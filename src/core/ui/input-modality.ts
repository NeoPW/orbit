/**
 * Remembers on <html data-input> whether the last real input was a touch or the keyboard. A browser shows the focus ring
 * on an element focused by code after a touch once something was typed; with `data-input="touch"` theme.css hides it.
 * A mouse counts as "keyboard": the browser's own :focus-visible behaviour is right there.
 */
export type InputModality = 'touch' | 'keyboard';

export interface ModalityEvent {
  type: string;
  pointerType?: string;
  key?: string;
  target?: unknown;
}

const NOT_TEXT = ['button', 'checkbox', 'radio', 'range', 'color', 'submit', 'reset'];

function isTextField(target: unknown): boolean {
  const el = target as { tagName?: string; type?: string; isContentEditable?: boolean } | null | undefined;
  if (!el) return false;
  if (el.isContentEditable || el.tagName === 'TEXTAREA') return true;
  return el.tagName === 'INPUT' && !NOT_TEXT.includes(el.type ?? 'text');
}

/** The modality an input event shows, or null when it says nothing, like typing in a field on the on-screen keyboard. */
export function modalityOf(event: ModalityEvent): InputModality | null {
  if (event.type === 'pointerdown') return event.pointerType === 'mouse' ? 'keyboard' : 'touch';
  if (event.key === 'Tab') return 'keyboard';
  // Arrow keys move the focus, except in a text field where they move the caret.
  if (event.key?.startsWith('Arrow') && !isTextField(event.target)) return 'keyboard';
  return null;
}

/** Starts following the input. Returns the stop function. */
export function startInputModality(): () => void {
  const update = (event: Event) => {
    const modality = modalityOf(event as Event & ModalityEvent);
    if (modality) document.documentElement.dataset.input = modality;
  };
  window.addEventListener('pointerdown', update, true);
  window.addEventListener('keydown', update, true);
  return () => {
    window.removeEventListener('pointerdown', update, true);
    window.removeEventListener('keydown', update, true);
  };
}
