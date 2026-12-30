// Dragging a bottom sheet down to close it.

/** Share of the sheet's height after which letting go closes it. */
const CLOSE_SHARE = 0.25;
/** A quick downward flick closes it too: pixels per millisecond, after a minimal way. */
const FLICK_VELOCITY = 0.5;
const FLICK_DISTANCE = 24;
/** A drag taken back this fast keeps the sheet open wherever it is. */
const RETURN_VELOCITY = -0.2;

/** Whether a sheet of `height` dragged down by `distance` and released at `velocity` (downwards positive) closes. */
export function dragCloses(distance: number, height: number, velocity: number): boolean {
  if (distance <= 0 || velocity < RETURN_VELOCITY) return false;
  return distance > height * CLOSE_SHARE || (velocity > FLICK_VELOCITY && distance > FLICK_DISTANCE);
}
