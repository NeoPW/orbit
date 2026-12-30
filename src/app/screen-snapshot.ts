import styles from './screen-snapshot.module.css';

/** The new screen counts as drawn when it has content and nothing was added or removed for this long. */
const QUIET_MS = 50;
/** The old screen never stays longer than this. */
const MAX_MS = 400;

export interface Snapshot {
  /** Fades the old screen out in `fadeMs` as soon as the new one is drawn and `settled`; `onStart` runs at that moment. */
  reveal: (settled: () => boolean, fadeMs: number, onStart: () => void) => void;
  remove: () => void;
}

/** A still copy of the current screen over the app, so that the next one can load its data unseen. Null before the app is drawn. */
export function takeSnapshot(): Snapshot | null {
  const root = document.getElementById('root');
  const source = root?.firstElementChild;
  if (!root || !source) return null;
  const overlay = document.createElement('div');
  overlay.className = styles.snapshot!;
  overlay.inert = true;
  overlay.setAttribute('aria-hidden', 'true');
  const copy = source.cloneNode(true) as Element;
  overlay.append(copy);
  document.body.append(overlay);

  // A copy starts unscrolled, with fields at their first value.
  const originals = [source, ...source.querySelectorAll('*')];
  const copies = [copy, ...copy.querySelectorAll('*')];
  originals.forEach((original, i) => {
    const target = copies[i]!;
    if (original.scrollTop || original.scrollLeft) {
      target.scrollTop = original.scrollTop;
      target.scrollLeft = original.scrollLeft;
    }
    if (original instanceof HTMLInputElement || original instanceof HTMLTextAreaElement) (target as HTMLInputElement).value = original.value;
    if (original instanceof HTMLInputElement) (target as HTMLInputElement).checked = original.checked;
  });
  for (const target of copies) target.removeAttribute('id');
  for (const dialog of copy.querySelectorAll('dialog')) dialog.remove();

  let start: (() => void) | null = null;
  let done = false;
  let quiet: number | undefined;
  const drawn = () => (root.querySelector('main') ?? root.firstElementChild)?.childElementCount;
  let settled = () => true;

  const remove = () => {
    done = true;
    observer.disconnect();
    window.clearTimeout(quiet);
    window.clearTimeout(limit);
    overlay.remove();
  };
  const go = () => {
    if (done) return;
    done = true;
    observer.disconnect();
    window.clearTimeout(quiet);
    window.clearTimeout(limit);
    if (start) start();
    else overlay.remove();
  };
  const wait = () => {
    window.clearTimeout(quiet);
    quiet = window.setTimeout(() => (start && drawn() && settled() ? go() : wait()), QUIET_MS);
  };
  const observer = new MutationObserver(wait);
  observer.observe(root, { childList: true, subtree: true });
  const limit = window.setTimeout(go, MAX_MS);

  return {
    reveal(isSettled, fadeMs, onStart) {
      settled = isSettled;
      start = () => {
        onStart();
        const fade = fadeMs > 0 ? overlay.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: fadeMs, easing: 'ease-out', fill: 'forwards' }) : undefined;
        if (fade) fade.onfinish = () => overlay.remove();
        else overlay.remove();
      };
      wait();
    },
    remove,
  };
}
