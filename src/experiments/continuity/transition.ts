import { flushSync } from 'react-dom';
import { frames } from '../../core/db/live.ts';
import { parsePath, pathOf, type Route } from '../../core/routing/routes.ts';
import { historyEntry } from '../../core/routing/useRoute.ts';
import { directionOf, isSeen, morphKeys, moveOf, titleStart, type Move, type Point, type Shown, type Title } from './motion.ts';

/** A browser that has no picture of the old screen after this is too busy for a movement: the new screen is drawn at once. */
const PICTURE_MS = 100;
/** The new screen loads its data first; after this it is shown as it is. */
const CONTENT_MS = 120;
/** No change for this long: the screen has what it shows first. Later sections appear in the moving picture, which is live. */
const QUIET_MS = 8;
const SLIDE_PX = 28;

const EVENTS = ['orbit:navigate', 'popstate'] as const;

const canTransition = () =>
  typeof document.startViewTransition === 'function' && !document.hidden && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function shownNow(): Shown {
  return { route: parsePath(window.location.pathname + window.location.search, { dev: import.meta.env.DEV }).route, index: historyEntry().index };
}

const mainElement = () => document.querySelector<HTMLElement>('[data-ui="main"]');

/** Where a destination is drawn in the navigation. */
function linkPosition(route: Route): Point | undefined {
  const path = pathOf({ name: route.name } as Route);
  const link = [...document.querySelectorAll('[data-ui="shell"] nav a[href]')].find((a) => a.getAttribute('href') === path);
  const box = link?.getBoundingClientRect();
  return box && box.width > 0 ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : undefined;
}

function destinationOf(route: Route): Route {
  return route.name === 'goal' || route.name === 'project' || route.name === 'task' ? { name: 'plan' } : route;
}

/** What is drawn over the screen: the message, the flask, a floating navigation. */
function overlays(main: HTMLElement): HTMLElement[] {
  const view = main.getBoundingClientRect();
  return [...(main.parentElement?.children ?? [])].filter((element): element is HTMLElement => {
    if (!(element instanceof HTMLElement) || element === main) return false;
    if (main.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING) return true;
    return element.matches('nav, :has(nav)') && isSeen(element.getBoundingClientRect(), view);
  });
}

const morphSelector = (key: string) => `[data-morph="${CSS.escape(key)}"]`;

/** The element standing for `key` on the current screen: the one just used when there are several. */
function findMorph(main: HTMLElement, key: string, used: Element | null): HTMLElement | null {
  const view = main.getBoundingClientRect();
  const all = [...main.querySelectorAll<HTMLElement>(morphSelector(key))].filter((e) => isSeen(e.getBoundingClientRect(), view));
  return all.find((e) => used && e.contains(used)) ?? all[0] ?? null;
}

interface TitleElement extends Title {
  element: HTMLElement;
  text: string;
}

/** Finds the title in a morphing element: the heading of a page, or the text that equals it. */
function findTitle(root: HTMLElement, text: string): TitleElement | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node.parentElement;
    if (!element || node.textContent?.trim() !== text) continue;
    const style = getComputedStyle(element);
    if (style.display === 'inline') return null;
    const range = document.createRange();
    range.selectNodeContents(node);
    const [inner, outer] = [range.getBoundingClientRect(), element.getBoundingClientRect()];
    const lines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
    return { element, text, lines, fontSize: parseFloat(style.fontSize), offset: { x: inner.x - outer.x, y: inner.y - outer.y } };
  }
  return null;
}

/** Gives elements a `view-transition-name` and takes it back. */
function createNames() {
  const named = new Map<string, HTMLElement>();
  return {
    set(name: string, element: HTMLElement) {
      this.clear(name);
      element.style.setProperty('view-transition-name', name);
      named.set(name, element);
    },
    clear(name: string) {
      named.get(name)?.style.removeProperty('view-transition-name');
      named.delete(name);
    },
    clearAll() {
      for (const name of [...named.keys()]) this.clear(name);
    },
  };
}

/** Resolves as soon as `content` has an element for `target`, or without one when it shows something and rests for a moment; at the latest after the cap. */
function contentShown(content: Element, target: string | null, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    let quiet: number | undefined;
    const check = () => {
      window.clearTimeout(quiet);
      if (target) {
        if (content.querySelector(target)) done();
      } else if (content.childElementCount > 0) quiet = window.setTimeout(done, QUIET_MS);
    };
    const observer = new MutationObserver(check);
    const cap = window.setTimeout(done, CONTENT_MS);
    function done() {
      window.clearTimeout(quiet);
      window.clearTimeout(cap);
      observer.disconnect();
      signal.removeEventListener('abort', done);
      resolve();
    }
    signal.addEventListener('abort', done);
    observer.observe(content, { childList: true, subtree: true, characterData: true });
    check();
  });
}

interface Running {
  /** The new screen is drawn; before that a further navigation has nothing to move from. */
  drawn: boolean;
  skip: () => void;
}

/**
 * Runs ahead of the router: holds its event until the browser has a picture of the old screen, then lets React draw
 * the new one and the browser moves between the two. Returns a function that stops all of it.
 */
export function startContinuity(): () => void {
  let shown = shownNow();
  let running: Running | null = null;
  let replaying = false;
  let used: Element | null = null;

  let pressedEarly = false;

  // While the pictures move, the browser finds nothing of the screen below the pointer. A press ends the movement, and
  // its click goes to what is then under it, so none is lost.
  function onPress() {
    pressedEarly = running?.drawn ?? false;
    if (pressedEarly) running?.skip();
  }

  function onClick(event: MouseEvent) {
    used = event.target instanceof Element ? event.target : null;
    if (!pressedEarly || !event.isTrusted) return;
    pressedEarly = false;
    const control = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('button, a[href], label, summary, input, textarea');
    if (!control || control.contains(used)) return;
    event.stopPropagation();
    event.preventDefault();
    control.focus({ preventScroll: true });
    control.click();
  }

  function onNavigate(event: Event) {
    if (replaying) return;
    const from = shown;
    const to = shownNow();
    const waiting = running !== null && !running.drawn;
    shown = to;
    running?.skip();
    const main = mainElement();
    const move = moveOf(from, to);
    if (waiting || !main || move === 'none' || !canTransition()) return;
    event.stopImmediatePropagation();
    const { type } = event;
    run(main, from.route, to.route, move, () => {
      replaying = true;
      try {
        flushSync(() => window.dispatchEvent(type === 'popstate' ? new PopStateEvent(type, { state: window.history.state }) : new Event(type)));
      } finally {
        replaying = false;
      }
    });
  }

  function run(main: HTMLElement, from: Route, to: Route, move: Move, replay: () => void) {
    const root = document.documentElement;
    const names = createNames();
    const abort = new AbortController();

    const source = morphKeys(from, to, move)
      .map((key) => ({ key, element: findMorph(main, key, used) }))
      .find((found) => found.element !== null);
    const oldTexts = new Map<string, TitleElement>();
    if (source?.element) {
      names.set('continuity-box', source.element);
      // The title is the text that both sides share; the page shows it as its heading.
      for (const element of source.element.querySelectorAll<HTMLElement>('h1, button, span')) {
        const text = [...element.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())?.textContent?.trim();
        const title = text ? findTitle(source.element, text) : null;
        if (title) {
          oldTexts.set(title.text, title);
          names.set('continuity-title', title.element);
          break;
        }
      }
    }
    names.set('continuity-main', main);
    overlays(main).forEach((element, i) => names.set(`continuity-over-${i}`, element));

    const direction = directionOf(move, from, to, linkPosition(destinationOf(from)), linkPosition(destinationOf(to)));
    root.style.setProperty('--continuity-x', `${direction.x * SLIDE_PX}px`);
    root.style.setProperty('--continuity-y', `${direction.y * SLIDE_PX}px`);
    root.dataset.continuity = 'move';

    // A sheet or dialog opened meanwhile would be below the moving pictures.
    const sheets = new MutationObserver(() => {
      if (document.querySelector('dialog[open]')) self.skip();
    });

    let isReplayed = false;
    const draw = () => {
      window.clearTimeout(late);
      if (!isReplayed) replay();
      isReplayed = true;
    };
    const late = window.setTimeout(() => {
      self.skip();
      draw();
    }, PICTURE_MS);

    const transition = document.startViewTransition(async () => {
      names.clear('continuity-box');
      names.clear('continuity-title');
      // No frames are drawn until this is done, so the screen's queries must not wait for one.
      frames.held = true;
      try {
        draw();
        // Reading the height applies the scroll position of the still empty screen, as without a transition.
        void main.scrollHeight;
        const content = main.querySelector('[data-ui="content"]');
        if (!content || abort.signal.aborted) return;
        await contentShown(content, source ? morphSelector(source.key) : null, abort.signal);
        if (abort.signal.aborted) return;
        if (document.querySelector('dialog[open]')) return self.skip();
        const target = source && findMorph(main, source.key, null);
        if (target) morph(target);
        sheets.observe(document.body, { attributes: true, attributeFilter: ['open'], childList: true, subtree: true });
      } finally {
        frames.held = false;
        self.drawn = true;
      }
    });

    function morph(target: HTMLElement) {
      const style = getComputedStyle(target);
      names.set('continuity-box', target);
      root.dataset.continuity = 'morph';
      root.style.setProperty('--continuity-radius', style.borderTopLeftRadius);
      // The colours of the tile stay while its content changes.
      const head = target.querySelector<HTMLElement>('[data-ui="tile-header"]');
      const rail = getComputedStyle(target, '::before');
      const isRail = parseFloat(rail.width) <= 8 && rail.position === 'absolute';
      const tint = head ? getComputedStyle(head).backgroundColor : 'transparent';
      const layers = [isRail && `linear-gradient(${rail.backgroundColor}, ${rail.backgroundColor}) 0 0 / ${rail.width} 100% no-repeat`, head && `linear-gradient(${tint}, ${tint}) 0 0 / 100% ${head.offsetHeight}px no-repeat`, style.backgroundColor];
      root.style.setProperty('--continuity-ground', layers.filter(Boolean).join(', '));
      root.style.setProperty('--continuity-line', `${style.borderTopWidth} solid ${style.borderTopColor}`);
      const [old] = oldTexts.values();
      const title = old && findTitle(target, old.text);
      const start = title && titleStart(old, title);
      if (!start) return;
      names.set('continuity-title', title.element);
      root.style.setProperty('--continuity-title', `translate(${start.x}px, ${start.y}px) scale(${start.scale})`);
    }

    function cleanUp() {
      sheets.disconnect();
      names.clearAll();
      if (running !== self) return;
      running = null;
      delete root.dataset.continuity;
      for (const name of ['x', 'y', 'radius', 'ground', 'line', 'title']) root.style.removeProperty(`--continuity-${name}`);
    }

    const self: Running = {
      drawn: false,
      skip() {
        abort.abort();
        transition.skipTransition();
        if (self.drawn) cleanUp();
      },
    };
    running = self;
    // Skipping rejects `ready`; that is the normal way to interrupt.
    transition.ready.catch(() => {});
    transition.updateCallbackDone.catch((error: unknown) => console.error('Screen change failed', error));
    transition.finished.then(cleanUp, cleanUp);
  }

  for (const type of EVENTS) window.addEventListener(type, onNavigate, true);
  window.addEventListener('pointerdown', onPress, true);
  window.addEventListener('click', onClick, true);
  return () => {
    for (const type of EVENTS) window.removeEventListener(type, onNavigate, true);
    window.removeEventListener('pointerdown', onPress, true);
    window.removeEventListener('click', onClick, true);
    running?.skip();
  };
}
