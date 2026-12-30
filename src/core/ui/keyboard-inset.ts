// The on-screen keyboard shrinks only the visual viewport in the Android WebView: innerHeight, 100dvh and dialogs
// keep their size. `--keyboard-inset` on <html> says how much of the window's bottom the keyboard covers.

/** Smaller differences are not a keyboard (rounding, a moving browser bar). */
const MIN_KEYBOARD = 80;

/** Pixels hidden at the bottom of the window, rounded; 0 without a keyboard. */
export function keyboardInset(innerHeight: number, viewportHeight: number, offsetTop = 0): number {
  const hidden = Math.round(innerHeight - viewportHeight - offsetTop);
  return hidden < MIN_KEYBOARD ? 0 : hidden;
}

/** Keeps `--keyboard-inset` up to date and the focused field in view. Returns the function that stops it. */
export function watchKeyboardInset(): () => void {
  const viewport = window.visualViewport;
  if (!viewport) return () => {};
  let inset = 0;
  const update = () => {
    const next = keyboardInset(window.innerHeight, viewport.height, viewport.offsetTop);
    if (next === inset) return;
    inset = next;
    document.documentElement.style.setProperty('--keyboard-inset', `${next}px`);
    if (next === 0) return;
    // The dialog around the field just got smaller.
    requestAnimationFrame(() => {
      const field = document.activeElement;
      if (field?.matches('input, textarea')) field.scrollIntoView({ block: 'nearest' });
    });
  };
  update();
  viewport.addEventListener('resize', update);
  viewport.addEventListener('scroll', update);
  return () => {
    viewport.removeEventListener('resize', update);
    viewport.removeEventListener('scroll', update);
  };
}
