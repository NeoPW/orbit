import { useEffect, useRef, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import { longPressFeedback } from '../../../core/ui/haptics.ts';
import { scrollParent, type DragOrigin } from './useRowDrag.ts';

export const LONG_PRESS_MS = 400;
/** Movement in pixels that makes a press a scroll or a swipe instead. */
export const LONG_PRESS_SLOP = 8;

/** Distance from the scroll area's top or bottom edge within which a dragged row scrolls it. */
const EDGE = 64;
/** Pixels per frame at the very edge. */
const EDGE_SPEED = 10;
/** How long after the release of a picked up row its click is still swallowed. */
const CLICK_MS = 300;

export interface Point {
  x: number;
  y: number;
}

export type PressEvent = ({ type: 'move' } & Point) | { type: 'time' } | { type: 'up' } | { type: 'cancel' };

/** What a press that started at `from` and has not picked anything up yet does with `event`. */
export function pressStep(from: Point, event: PressEvent): 'wait' | 'pick' | 'cancel' {
  if (event.type === 'time') return 'pick';
  if (event.type === 'move') return Math.hypot(event.x - from.x, event.y - from.y) > LONG_PRESS_SLOP ? 'cancel' : 'wait';
  return 'cancel';
}

/** How far to scroll in one frame with the finger at `y`, in an area from `top` to `bottom`. */
export function edgeScroll(y: number, top: number, bottom: number): number {
  const speed = (depth: number) => Math.ceil((Math.min(depth, EDGE) / EDGE) * EDGE_SPEED);
  if (y < top + EDGE) return -speed(top + EDGE - y);
  if (y > bottom - EDGE) return speed(y - (bottom - EDGE));
  return 0;
}

/**
 * Long press to drag on the phone: the returned function gives the props of row `id`. Holding a finger still for
 * `LONG_PRESS_MS` calls `start` (a `useRowDrag`); moving earlier leaves the gesture to scrolling. While a row is
 * picked up, `container` blocks scrolling and the release does not click anything.
 */
export function useLongPressDrag(container: RefObject<HTMLElement | null>, enabled: boolean) {
  const holding = useRef(false);
  const stop = useRef<(() => void) | null>(null);

  // Not `touch-action`, which cannot change during a gesture. Added up front: a listener added mid-gesture may be too late.
  useEffect(() => {
    const root = container.current;
    if (!enabled || !root) return;
    const block = (event: TouchEvent) => {
      if (holding.current && event.cancelable) event.preventDefault();
    };
    root.addEventListener('touchmove', block, { passive: false });
    return () => root.removeEventListener('touchmove', block);
  }, [container, enabled]);

  useEffect(() => () => stop.current?.(), []);

  function press(event: ReactPointerEvent<HTMLElement>, id: string, start: (origin: DragOrigin, id: string) => void) {
    if (!event.isPrimary || event.button !== 0) return;
    stop.current?.();
    const row = event.currentTarget;
    const { pointerId } = event;
    const from = { x: event.clientX, y: event.clientY };
    let last = from;
    let frame = 0;

    const pickUp = () => {
      holding.current = true;
      longPressFeedback();
      start({ button: 0, currentTarget: row, pointerId, clientY: last.y }, id);
      const pickedAt = last;
      const scroller = scrollParent(row);
      let moved = false;
      const scroll = () => {
        // Picking up a row near an edge must not scroll by itself.
        moved ||= Math.abs(last.y - pickedAt.y) > LONG_PRESS_SLOP;
        if (moved) {
          const area = scroller.getBoundingClientRect();
          const page = scroller === document.scrollingElement;
          scroller.scrollTop += edgeScroll(last.y, page ? 0 : area.top, page ? window.innerHeight : area.bottom);
        }
        frame = requestAnimationFrame(scroll);
      };
      frame = requestAnimationFrame(scroll);
    };

    const timer = setTimeout(pickUp, LONG_PRESS_MS);
    const end = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      holding.current = false;
      stop.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      last = { x: e.clientX, y: e.clientY };
      if (!holding.current && pressStep(from, { type: 'move', ...last }) === 'cancel') end();
    };
    const onEnd = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      if (holding.current) swallowClick();
      end();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    stop.current = end;
  }

  return (id: string, start: (origin: DragOrigin, id: string) => void) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => press(event, id, start),
    onContextMenu: (event: ReactMouseEvent) => event.preventDefault(),
  });
}

/** The release of a picked up row must not open the task, tick its checkbox or start focus. */
function swallowClick(): void {
  const swallow = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    done();
  };
  const done = () => {
    clearTimeout(timer);
    window.removeEventListener('click', swallow, true);
    window.removeEventListener('pointerdown', done, true);
  };
  const timer = setTimeout(done, CLICK_MS);
  window.addEventListener('click', swallow, true);
  window.addEventListener('pointerdown', done, true);
}
