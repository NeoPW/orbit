/** Movement in pixels after which a touch is decided to be a swipe or a scroll. */
export const SWIPE_LOCK = 10;
/** Touches this close to the left or right screen edge belong to Android's Back gesture. */
export const EDGE_ZONE = 24;
/** Share of the row's width past which releasing acts. */
export const SWIPE_SHARE = 0.35;
/** A flick: at least this fast (pixels per millisecond) over at least `FLICK_DISTANCE` pixels. */
export const FLICK_SPEED = 0.6;
export const FLICK_DISTANCE = 40;

export type SwipeAxis = 'pending' | 'horizontal' | 'vertical';
export type SwipeDirection = 'right' | 'left';

export function startsAtEdge(x: number, screenWidth: number): boolean {
  return x < EDGE_ZONE || x > screenWidth - EDGE_ZONE;
}

/** The direction of a gesture that moved `dx`, `dy` from its start. */
export function lockAxis(dx: number, dy: number): SwipeAxis {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_LOCK) return 'pending';
  return Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
}

export function pastThreshold(dx: number, width: number): boolean {
  return width > 0 && Math.abs(dx) >= width * SWIPE_SHARE;
}

/** What releasing does after moving `dx` on a row `width` wide at `speed` (signed, pixels per millisecond); null springs back. */
export function swipeOutcome(dx: number, width: number, speed: number): SwipeDirection | null {
  const direction = dx > 0 ? 'right' : 'left';
  const flick = Math.abs(dx) >= FLICK_DISTANCE && speed * Math.sign(dx) >= FLICK_SPEED;
  return pastThreshold(dx, width) || flick ? direction : null;
}
