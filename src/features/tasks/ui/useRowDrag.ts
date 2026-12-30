import { useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';

/** A row as measured when a drag starts (viewport pixels). */
export interface MeasuredRow {
  id: string;
  /** The row's `data-zone`, for areas made of several lists (Home's To do and the more tasks). */
  zone: string | null;
  top: number;
  bottom: number;
  /** Vertical centre. */
  mid: number;
}

export interface MeasuredArea {
  /** The `[data-task-id]` rows in DOM order. */
  rows: MeasuredRow[];
  /** Vertical centre of the first `[data-drop-boundary]` element, if any. */
  boundary: number | null;
}

export interface RowDragOptions<T> {
  container: RefObject<HTMLElement | null>;
  /** The drop target for row `id` when its centre is at `y`, or null where it cannot be dropped. */
  resolve: (id: string, y: number, area: MeasuredArea) => T | null;
  onDrop: (id: string, target: T) => void;
}

export interface RowDragState<T> {
  id: string;
  /** Pointer movement since the drag started, in pixels. */
  dy: number;
  target: T | null;
}

/** What a drag needs of the pointer event that starts it (a long press hands these over after the event). */
export type DragOrigin = Pick<ReactPointerEvent<HTMLElement>, 'button' | 'currentTarget' | 'pointerId' | 'clientY'>;

/** The nearest ancestor of `el` (or `el`) that scrolls vertically, else the page. */
export function scrollParent(el: HTMLElement): Element {
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight) return node;
  }
  return document.scrollingElement ?? document.documentElement;
}

/** Rows below the dragged one's centre `y`, among `rows` without the dragged row: the insertion index. */
export function insertionIndex(rows: readonly MeasuredRow[], id: string, y: number): number {
  return rows.filter((r) => r.id !== id && r.mid < y).length;
}

/**
 * Drags rows by a handle: `start` captures the pointer, the rows of `container` are measured once, and every move
 * asks `resolve` for the target under the dragged row; releasing calls `onDrop` with a non-null target.
 */
export function useRowDrag<T>({ container, resolve, onDrop }: RowDragOptions<T>) {
  const [drag, setDrag] = useState<RowDragState<T> | null>(null);

  function start(event: DragOrigin, id: string) {
    if (event.button !== 0) return;
    const root = container.current;
    if (!root) return;
    const handle = event.currentTarget;
    const rows = [...root.querySelectorAll<HTMLElement>('[data-task-id]')].map((el) => {
      const rect = el.getBoundingClientRect();
      return { id: el.dataset.taskId ?? '', zone: el.dataset.zone ?? null, top: rect.top, bottom: rect.bottom, mid: rect.top + rect.height / 2 };
    });
    const own = rows.find((r) => r.id === id);
    if (!own) return;
    const edge = root.querySelector('[data-drop-boundary]')?.getBoundingClientRect();
    const area: MeasuredArea = { rows, boundary: edge ? edge.top + edge.height / 2 : null };
    handle.setPointerCapture(event.pointerId);
    const startY = event.clientY;
    const targetFor = (dy: number) => resolve(id, own.mid + dy, area);
    setDrag({ id, dy: 0, target: targetFor(0) });

    // The rows were measured before any scrolling, so scrolling during the drag counts as movement.
    const scroller = scrollParent(root);
    const startScroll = scroller.scrollTop;
    let lastY = startY;
    const dyNow = () => lastY - startY + scroller.scrollTop - startScroll;
    const update = () => {
      const dy = dyNow();
      setDrag({ id, dy, target: targetFor(dy) });
    };
    const onMove = (e: PointerEvent) => {
      lastY = e.clientY;
      update();
    };
    const finish = (e: PointerEvent, commit: boolean) => {
      handle.removeEventListener('pointermove', onMove);
      handle.removeEventListener('pointerup', onUp);
      handle.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('scroll', update, true);
      if (handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId);
      lastY = e.clientY;
      const target = targetFor(dyNow());
      setDrag(null);
      if (commit && target !== null) onDrop(id, target);
    };
    const onUp = (e: PointerEvent) => finish(e, true);
    const onCancel = (e: PointerEvent) => finish(e, false);
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', onUp);
    handle.addEventListener('pointercancel', onCancel);
    window.addEventListener('scroll', update, true);
  }

  return { drag, start };
}
