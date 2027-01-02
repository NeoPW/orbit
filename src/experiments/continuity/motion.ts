import { sectionOf, type Route, type Section } from '../../core/routing/routes.ts';

// What moves where when the screen changes. Pure: the DOM side is in transition.ts.

export interface Shown {
  route: Route;
  /** Position of its history entry. */
  index: number;
}

/** `in` opens something from the current screen, `out` leaves it again, `across` goes to another destination. */
export type Move = 'in' | 'out' | 'across' | 'fade' | 'none';

export interface Point {
  x: number;
  y: number;
}

export interface Box extends Point {
  width: number;
  height: number;
}

const ORDER: Section[] = ['home', 'plan', 'review', 'stats', 'settings'];

const isDestination = (route: Route) => (ORDER as string[]).includes(route.name);

export function moveOf(from: Shown, to: Shown): Move {
  // Focus mode is a room of its own; the steps and periods of one screen are not places.
  if (from.route.name === 'focus' || to.route.name === 'focus') return 'none';
  if (from.route.name === to.route.name) return 'id' in from.route && 'id' in to.route && from.route.id !== to.route.id ? 'fade' : 'none';
  const [deepFrom, deepTo] = [!isDestination(from.route), !isDestination(to.route)];
  if (!deepFrom && !deepTo) return 'across';
  if (!deepFrom) return 'in';
  if (deepTo) return to.index < from.index ? 'out' : 'in';
  return to.index < from.index || sectionOf(from.route) === sectionOf(to.route) ? 'out' : 'across';
}

/** The `data-morph` value of a route that shows one project or goal. */
export function morphKey(route: Route): string | null {
  return route.name === 'project' || route.name === 'goal' ? `${route.name}:${route.id}` : null;
}

/** What may keep its identity, best first: what is being opened, or on the way out what is being left. */
export function morphKeys(from: Route, to: Route, move: Move): string[] {
  const keys = move === 'out' ? [morphKey(from), morphKey(to)] : [morphKey(to), morphKey(from)];
  return keys.filter((key) => key !== null);
}

/**
 * The direction the new screen comes from, as a unit vector. Between destinations it follows their places in the
 * navigation as drawn (a sidebar moves up and down, a dock left and right), or their order when they are not drawn.
 */
export function directionOf(move: Move, from: Route, to: Route, fromLink?: Point, toLink?: Point): Point {
  if (move === 'in') return { x: 1, y: 0 };
  if (move === 'out') return { x: -1, y: 0 };
  if (move !== 'across') return { x: 0, y: 0 };
  if (fromLink && toLink) {
    const dx = toLink.x - fromLink.x;
    const dy = toLink.y - fromLink.y;
    if (Math.abs(dx) > Math.abs(dy)) return { x: Math.sign(dx), y: 0 };
    if (dy !== 0) return { x: 0, y: Math.sign(dy) };
  }
  const place = (route: Route) => ORDER.indexOf(sectionOf(route) as Section);
  const a = place(from);
  const b = place(to);
  return { x: 0, y: a < 0 || b < 0 ? 0 : Math.sign(b - a) };
}

/** Whether enough of `box` is inside `view` for the eye to follow it. */
export function isSeen(box: Box, view: Box): boolean {
  const width = Math.min(box.x + box.width, view.x + view.width) - Math.max(box.x, view.x);
  const height = Math.min(box.y + box.height, view.y + view.height) - Math.max(box.y, view.y);
  return width >= Math.min(24, box.width) && height >= Math.min(24, box.height) && width > 0 && height > 0;
}

export interface Title {
  /** Where the text starts inside its element. */
  offset: Point;
  fontSize: number;
  lines: number;
}

/** How the new title is drawn at first so that it covers the old one exactly; null when they wrap differently. */
export function titleStart(from: Title, to: Title): (Point & { scale: number }) | null {
  if (from.lines !== to.lines || from.lines > 1) return null;
  const scale = from.fontSize / to.fontSize;
  return { scale, x: from.offset.x - to.offset.x * scale, y: from.offset.y - to.offset.y * scale };
}
