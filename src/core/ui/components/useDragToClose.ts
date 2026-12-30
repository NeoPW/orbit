import { useEffect, useRef, type PointerEvent } from 'react';
import { dragCloses } from '../drag.ts';

/** Matches --motion-normal. */
const SETTLE_MS = 200;
/** The velocity on release is measured over the last moments of the drag. */
const VELOCITY_MS = 100;

interface Drag {
  pointerId: number;
  startY: number;
  samples: { y: number; at: number }[];
}

/**
 * Handlers for the top of a bottom sheet: dragging it moves the dialog down; letting go closes the sheet or springs
 * it back (see `dragCloses`). `asks` says that closing will first ask a question, so the sheet stays in place for it.
 */
export function useDragToClose(onClose: () => void, asks?: () => boolean) {
  const drag = useRef<Drag | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** Moves the dialog around the dragged top. */
  function moveTo(top: HTMLElement, translate: string, animate: boolean) {
    const element = top.closest('dialog');
    if (!element) return;
    element.style.transition = animate ? 'translate var(--motion-normal) var(--ease-out)' : 'none';
    element.style.translate = translate;
  }

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('button, a, input')) return;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      drag.current = { pointerId: event.pointerId, startY: event.clientY, samples: [{ y: event.clientY, at: event.timeStamp }] };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const current = drag.current;
      if (current?.pointerId !== event.pointerId) return;
      current.samples = [...current.samples.filter((s) => event.timeStamp - s.at <= VELOCITY_MS), { y: event.clientY, at: event.timeStamp }];
      moveTo(event.currentTarget, `0 ${Math.max(0, event.clientY - current.startY)}px`, false);
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      const current = drag.current;
      if (current?.pointerId !== event.pointerId) return;
      drag.current = null;
      const top = event.currentTarget;
      const first = current.samples.find((s) => event.timeStamp - s.at <= VELOCITY_MS);
      const velocity = first && event.timeStamp > first.at ? (event.clientY - first.y) / (event.timeStamp - first.at) : 0;
      const closes = dragCloses(event.clientY - current.startY, top.closest('dialog')?.offsetHeight ?? 0, velocity);
      if (!closes || asks?.()) {
        moveTo(top, '', true);
        if (closes) onClose();
        return;
      }
      moveTo(top, '0 100%', true);
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      timer.current = window.setTimeout(
        () => {
          onClose();
          // Still there when the caller did not close it.
          requestAnimationFrame(() => moveTo(top, '', true));
        },
        still ? 0 : SETTLE_MS,
      );
    },
    onPointerCancel(event: PointerEvent<HTMLElement>) {
      drag.current = null;
      moveTo(event.currentTarget, '', true);
    },
  };
}
