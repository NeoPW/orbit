/** A place in the app. */
export type Route =
  | { name: 'home' }
  /** The day timeline on its own screen (phone layout only). */
  | { name: 'today' }
  /** Exercises and workouts (phone layout only). */
  | { name: 'workouts' }
  /** A workout session, running or finished (phone layout only). */
  | { name: 'workout-session'; id: string }
  /** The focus view of one exercise of a session; `entry` is the session exercise (phone layout only). */
  | { name: 'workout-exercise'; id: string; entry: string }
  /** The summary of a finished session (phone layout only). */
  | { name: 'workout-summary'; id: string }
  /** An exercise's history (phone layout only). */
  | { name: 'exercise-history'; id: string }
  | { name: 'plan' }
  /** The Review tab; `week` (a Monday, `yyyy-mm-dd`) is kept in the address (`?week=`), the current week when missing. */
  | { name: 'review'; week?: string }
  /** The Stats tab; `period` (`2026-11`, `2026-Q4`, `2026` or `all`) is kept in the address (`?period=`), the current month when missing. */
  | { name: 'stats'; period?: string }
  | { name: 'settings' }
  | { name: 'goal'; id: string }
  | { name: 'project'; id: string }
  | { name: 'task'; id: string }
  /** The guided review; `step` is kept in the address (`?step=`) so reload returns to it. */
  | { name: 'review-flow'; step?: string }
  | { name: 'review-history'; id: string }
  | { name: 'focus' }
  | { name: 'dev-components' };

export type RouteName = Route['name'];

/** The destination a route belongs to, marked in the navigation. */
export type Section = 'home' | 'today' | 'workouts' | 'plan' | 'review' | 'stats' | 'settings';

/** Routes without parameters, by path. */
const STATIC_PATHS = {
  home: '/home',
  today: '/today',
  workouts: '/workouts',
  plan: '/plan',
  review: '/review',
  stats: '/stats',
  settings: '/settings',
  'review-flow': '/review/flow',
  focus: '/focus',
  'dev-components': '/dev/components',
} as const;

/** Routes with an id as last path segment, by path prefix. */
const ID_PREFIXES = {
  goal: '/goals/',
  project: '/projects/',
  task: '/tasks/',
  'workout-session': '/workouts/sessions/',
  'exercise-history': '/workouts/exercises/',
  'review-history': '/review/history/',
} as const;

/** The last segment of a session's summary address; any other segment there is a session exercise. */
const SUMMARY = 'summary';

/** Screens that exist only in the phone layout; a wide window shows Home instead. */
export function isPhoneOnly(route: Route): boolean {
  return route.name === 'today' || sectionOf(route) === 'workouts';
}

type StaticName = keyof typeof STATIC_PATHS;
type IdName = keyof typeof ID_PREFIXES;

export const HOME: Route = { name: 'home' };

export function pathOf(route: Route): string {
  if (route.name === 'workout-exercise' || route.name === 'workout-summary') {
    const page = route.name === 'workout-summary' ? SUMMARY : encodeURIComponent(route.entry);
    return `${ID_PREFIXES['workout-session']}${encodeURIComponent(route.id)}/${page}`;
  }
  if (route.name in ID_PREFIXES) {
    const { name, id } = route as Extract<Route, { name: IdName }>;
    return ID_PREFIXES[name] + encodeURIComponent(id);
  }
  const path = STATIC_PATHS[route.name as StaticName];
  if (route.name === 'review-flow' && route.step) return `${path}?step=${encodeURIComponent(route.step)}`;
  if (route.name === 'review' && route.week) return `${path}?week=${encodeURIComponent(route.week)}`;
  if (route.name === 'stats' && route.period) return `${path}?period=${encodeURIComponent(route.period)}`;
  return path;
}

/** The destination a route belongs to; `null` for the dev gallery. Details belong to Plan, review pages to Review. */
export function sectionOf(route: Route): Section | null {
  switch (route.name) {
    case 'home':
    case 'focus':
      return 'home';
    case 'plan':
    case 'goal':
    case 'project':
    case 'task':
      return 'plan';
    case 'review':
    case 'review-flow':
    case 'review-history':
      return 'review';
    case 'stats':
      return 'stats';
    case 'today':
      return 'today';
    case 'workouts':
    case 'workout-session':
    case 'workout-exercise':
    case 'workout-summary':
    case 'exercise-history':
      return 'workouts';
    case 'settings':
      return 'settings';
    case 'dev-components':
      return null;
  }
}

export interface ParsedPath {
  route: Route;
  /** Set when the path is not the route's own path; the address bar should be replaced with it. */
  redirect?: string;
}

/**
 * Maps a location (`pathname`, optionally followed by `?query`) to a route.
 * `/`, unknown paths and (outside development) the dev-only gallery fall back
 * to Home and ask for a redirect to `/home`.
 */
export function parsePath(location: string, options: { dev?: boolean } = {}): ParsedPath {
  const [pathname = '', query = ''] = location.split('?', 2);
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const route = routeOfPath(path, new URLSearchParams(query), options.dev ?? false);
  if (!route) return { route: HOME, redirect: STATIC_PATHS.home };
  if (path === pathname) return { route };
  return { route, redirect: pathOf(route) };
}

function routeOfPath(path: string, query: URLSearchParams, dev: boolean): Route | null {
  for (const [name, own] of Object.entries(STATIC_PATHS) as [StaticName, string][]) {
    if (own !== path) continue;
    if (name === 'dev-components' && !dev) return null;
    if (name === 'review-flow') {
      const step = query.get('step');
      return step ? { name, step } : { name };
    }
    if (name === 'review') {
      const week = query.get('week');
      return week && /^\d{4}-\d{2}-\d{2}$/.test(week) ? { name, week } : { name };
    }
    if (name === 'stats') {
      const period = query.get('period');
      return period ? { name, period } : { name };
    }
    return { name } as Route;
  }
  for (const [name, prefix] of Object.entries(ID_PREFIXES) as [IdName, string][]) {
    if (!path.startsWith(prefix)) continue;
    const [first = '', page, ...more] = path.slice(prefix.length).split('/');
    if (first === '' || more.length > 0) return null;
    try {
      const id = decodeURIComponent(first);
      if (page === undefined) return { name, id };
      if (name !== 'workout-session' || page === '') return null;
      return page === SUMMARY ? { name: 'workout-summary', id } : { name: 'workout-exercise', id, entry: decodeURIComponent(page) };
    } catch {
      return null;
    }
  }
  return null;
}
