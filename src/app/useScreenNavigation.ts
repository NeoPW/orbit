import { useLayoutEffect, useRef, type UIEvent } from 'react';
import { parsePath, pathOf, type Route } from '../core/routing/routes.ts';
import { historyEntry } from '../core/routing/useRoute.ts';
import { takeSnapshot, type Snapshot } from './screen-snapshot.ts';
import { screenTransition, type ShownScreen, type Transition } from './screen-transition.ts';

/** How long a restored scroll position waits for the screen's data to make it tall enough. */
const RESTORE_MS = 500;
const TRANSITION_MS = 220;
/** Short, so that the two screens' texts are not seen through each other. */
const FADE_MS = 90;
const SLIDE_PX = 24;

const FROM: Record<Exclude<Transition, 'none' | 'fade'>, string> = {
  forward: `translateX(${SLIDE_PX}px)`,
  back: `translateX(-${SLIDE_PX}px)`,
};

/** The new screen moves in below the fading snapshot of the old one. Only transform, and nothing stays on the element afterwards, so sticky bars keep working. */
function animate(element: HTMLElement, transition: Transition): void {
  if (transition === 'none' || transition === 'fade') return;
  element.animate?.([{ transform: FROM[transition] }, { transform: 'none' }], { duration: TRANSITION_MS, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
}

/** Scrolls to `top`, again while the content grows, until it is reached, the user touches or the time is up. */
function restoreScroll(scroller: HTMLElement, content: HTMLElement, top: number, done: () => void): () => void {
  const apply = () => {
    scroller.scrollTop = top;
    return Math.abs(scroller.scrollTop - top) < 1;
  };
  if (apply()) {
    done();
    return () => {};
  }
  const events = ['pointerdown', 'touchstart', 'wheel'] as const;
  const observer = new ResizeObserver(() => {
    if (apply()) stop();
  });
  const timer = window.setTimeout(() => stop(), RESTORE_MS);
  function stop() {
    observer.disconnect();
    window.clearTimeout(timer);
    for (const type of events) scroller.removeEventListener(type, stop);
    done();
  }
  observer.observe(content);
  for (const type of events) scroller.addEventListener(type, stop, { passive: true });
  return stop;
}

/**
 * The phone's screen changes in the shell's scroll container: a tab and a screen gone back to keep their scroll
 * position, a newly opened one starts at the top, and the new screen slides or fades in once it is drawn; until then a
 * snapshot of the old one stays visible. Does nothing on wide windows.
 */
export function useScreenNavigation(route: Route, isPhone: boolean) {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLElement>(null);
  const path = pathOf(route);
  const positions = useRef(new Map<string, number>());
  const shown = useRef<ShownScreen & { path: string }>(null);
  const restoring = useRef<(() => void) | null>(null);
  const snapshot = useRef<Snapshot | null>(null);

  // Before React renders the new route: capture listeners on the window run ahead of the router's own.
  useLayoutEffect(() => {
    if (!isPhone) return;
    const beforeChange = () => {
      const next = pathOf(parsePath(window.location.pathname + window.location.search).route);
      if (!shown.current || shown.current.path === next) return;
      snapshot.current?.remove();
      snapshot.current = takeSnapshot();
    };
    window.addEventListener('orbit:navigate', beforeChange, true);
    window.addEventListener('popstate', beforeChange, true);
    return () => {
      window.removeEventListener('orbit:navigate', beforeChange, true);
      window.removeEventListener('popstate', beforeChange, true);
      snapshot.current?.remove();
    };
  }, [isPhone]);

  useLayoutEffect(() => {
    const previous = shown.current;
    const next = { route, path, index: historyEntry().index };
    shown.current = next;
    if (!isPhone || !previous || previous.path === path) return;
    restoring.current?.();
    const transition = screenTransition(previous, next);
    const element = scroller.current;
    const inner = content.current;
    const reveal = (settled: () => boolean) => {
      const still = transition === 'none' || (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
      snapshot.current?.reveal(settled, still ? 0 : FADE_MS, () => {
        if (inner && !still) animate(inner, transition);
      });
    };
    // Focus mode has no scroll area.
    if (!element || !inner) return reveal(() => true);
    const isTab = route.name === 'home' || route.name === 'today' || route.name === 'workouts' || route.name === 'settings';
    const top = isTab || transition === 'back' ? (positions.current.get(path) ?? 0) : 0;
    let pending = true;
    const stop = restoreScroll(element, inner, top, () => {
      pending = false;
      restoring.current = null;
    });
    if (pending) restoring.current = stop;
    reveal(() => !pending);
  }, [route, path, isPhone]);

  // Saved while scrolling: once the next screen is rendered, the old one's position is already gone.
  function onScroll(event: UIEvent<HTMLElement>) {
    if (event.target === event.currentTarget && shown.current && !restoring.current) {
      positions.current.set(shown.current.path, event.currentTarget.scrollTop);
    }
  }

  return { scroller, content, onScroll };
}
