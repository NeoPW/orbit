import { useEffect, useState, type RefObject } from 'react';
import { mayFade } from './room.ts';

const QUIET_AFTER_MS = 4000;
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

export const reducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;

/** True after about 4 s without pointer or keyboard activity, unless something holds the controls (see `mayFade`). */
export function useQuiet(paused: boolean, controls: RefObject<HTMLElement | null>): boolean {
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    if (paused) return;
    let timer: ReturnType<typeof setTimeout>;
    let at = '';
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const element = controls.current;
        const fade = mayFade({
          paused,
          reducedMotion: reducedMotion(),
          open: document.querySelector('dialog[open], [role="menu"]') !== null || Boolean(element?.querySelector('form')),
          keyboardFocus: Boolean(element?.querySelector(':focus-visible')),
        });
        if (fade) setQuiet(true);
        else arm();
      }, QUIET_AFTER_MS);
    };
    const wake = () => {
      setQuiet(false);
      arm();
    };
    // Browsers also send a move when something changes under a resting pointer.
    const onMove = (event: PointerEvent) => {
      const position = `${event.screenX},${event.screenY}`;
      if (position !== at) wake();
      at = position;
    };
    const events = ['pointerdown', 'keydown', 'wheel', 'focusin'] as const;
    for (const name of events) window.addEventListener(name, wake, { capture: true, passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    arm();
    return () => {
      clearTimeout(timer);
      for (const name of events) window.removeEventListener(name, wake, { capture: true });
      window.removeEventListener('pointermove', onMove);
      setQuiet(false);
    };
  }, [paused, controls]);

  return quiet && !paused;
}
