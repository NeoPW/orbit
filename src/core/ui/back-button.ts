import { HOME, parsePath, pathOf, type Route } from '../routing/routes.ts';
import { historyEntry, navigate } from '../routing/useRoute.ts';
import { closeTopLayer } from './back-layers.ts';

// The phone's Back (see openspec mobile-layout, "Back on the phone"): it closes what is open, then goes up one
// screen, then to Home, and from Home leaves the app.

/** What Back does on a screen: leave the app, go to the previous history entry, or put another screen in its place. */
export type BackTarget = { kind: 'background' } | { kind: 'back' } | { kind: 'replace'; route: Route };

const WORKOUTS: Route = { name: 'workouts' };

/** `historyIndex` and `from` describe the current history entry (see `historyEntry`). */
export function backTarget(route: Route, historyIndex: number, from?: string): BackTarget {
  const up = (parent: Route): BackTarget => (historyIndex > 0 ? { kind: 'back' } : { kind: 'replace', route: parent });
  switch (route.name) {
    case 'home':
      return { kind: 'background' };
    case 'workout-exercise': {
      // Always the session's list, also when a notification opened the exercise over another screen.
      const list: Route = { name: 'workout-session', id: route.id };
      return historyIndex > 0 && from === pathOf(list) ? { kind: 'back' } : { kind: 'replace', route: list };
    }
    case 'workout-summary':
      // Only back to where a finished workout was looked up; right after finishing, the screens below belong to
      // the running session, so it is Workouts.
      return from?.startsWith('/workouts/exercises/') || from === pathOf(WORKOUTS) ? up(WORKOUTS) : { kind: 'replace', route: WORKOUTS };
    case 'workout-session':
    case 'exercise-history':
      return up(WORKOUTS);
    case 'goal':
    case 'project':
    case 'task':
    case 'focus':
      return up(HOME);
    case 'review-flow':
    case 'review-history':
      return up({ name: 'review' });
    default:
      return { kind: 'replace', route: HOME };
  }
}

/** Leaves the current screen; on Home it calls `toBackground` instead. */
export function leaveScreen(toBackground?: () => void): void {
  const { route } = parsePath(window.location.pathname + window.location.search);
  const { index, from } = historyEntry();
  const target = backTarget(route, index, from);
  if (target.kind === 'back') window.history.back();
  else if (target.kind === 'replace') navigate(target.route, { replace: true });
  else toBackground?.();
}

/** One press of Back: the topmost open layer closes, else the screen is left. */
export function handleBack(toBackground: () => void): void {
  if (!closeTopLayer()) leaveScreen(toBackground);
}
