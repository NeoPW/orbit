import { describe, expect, it } from 'vitest';
import { focusKeyTarget, isFormSubmitKey, matchShortcut, SHORTCUTS, withShortcut, type KeyInput } from './keys.ts';

const press = (key: string, more: Partial<KeyInput> = {}): KeyInput => ({
  key,
  shiftKey: false,
  ctrlKey: false,
  altKey: false,
  metaKey: false,
  editable: false,
  dialogOpen: false,
  onControl: false,
  ...more,
});
const action = (input: KeyInput, scope: 'global' | 'home' | 'plan' | 'focus' | 'detail' = 'global') => matchShortcut(input, scope)?.action ?? null;

describe('F', () => {
  it('opens the launcher beside the dock, also while a session is paused', () => {
    expect(focusKeyTarget({ running: false, dock: true, onHome: false })).toBe('launcher');
  });

  it("goes to Home's field on Home and where there is no dock", () => {
    expect(focusKeyTarget({ running: false, dock: true, onHome: true })).toBe('home-field');
    expect(focusKeyTarget({ running: false, dock: false, onHome: false })).toBe('home-field');
  });

  it('opens focus mode while a session runs', () => {
    expect(focusKeyTarget({ running: true, dock: true, onHome: true })).toBe('focus-mode');
  });
});

describe('roadmap keys', () => {
  it('zooms and shows today, on Plan only', () => {
    expect(action(press('+', { shiftKey: true }), 'plan')).toBe('plan-zoom-in');
    expect(action(press('-'), 'plan')).toBe('plan-zoom-out');
    expect(action(press('0'), 'plan')).toBe('plan-today');
    expect(action(press('+'), 'global')).toBeNull();
    expect(action(press('0', { editable: true }), 'plan')).toBeNull();
  });

  it('leaves the arrows and Esc to a focused control', () => {
    expect(action(press('ArrowDown'), 'plan')).toBe('plan-rows');
    expect(action(press('Escape'), 'plan')).toBe('plan-deselect');
    expect(action(press('ArrowDown', { onControl: true }), 'plan')).toBeNull();
  });

  it('keeps the global keys', () => {
    expect(action(press('t'), 'plan')).toBe('new-task');
  });
});

describe('global shortcuts', () => {
  it('maps the letters and Shift letters', () => {
    expect(action(press('t'))).toBe('new-task');
    expect(action(press('l'))).toBe('log-work');
    expect(action(press('f'))).toBe('focus-field');
    expect(action(press('P', { shiftKey: true }))).toBe('go-plan');
    expect(action(press('R', { shiftKey: true }))).toBe('go-review');
    expect(action(press('H', { shiftKey: true }))).toBe('go-home');
    expect(action(press('S', { shiftKey: true }))).toBe('go-stats');
    expect(action(press(',', { ctrlKey: true }))).toBe('go-settings');
    expect(action(press('?', { shiftKey: true }))).toBe('overlay');
    expect(action(press('k', { ctrlKey: true }))).toBe('palette');
  });

  it('opens the daily note with N on every screen, not while typing', () => {
    for (const scope of ['global', 'home', 'detail'] as const) expect(action(press('n'), scope)).toBe('daily-note');
    expect(action(press('n', { editable: true }), 'home')).toBeNull();
    expect(action(press('N', { shiftKey: true }))).toBeNull();
  });

  it('does not take Shift+T for T', () => {
    expect(action(press('T', { shiftKey: true }))).toBeNull();
  });

  it('leaves letters to a text field, but opens the palette from it', () => {
    expect(action(press('t', { editable: true }))).toBeNull();
    expect(action(press('k', { ctrlKey: true, editable: true }))).toBe('palette');
  });

  it('does nothing while a dialog or sheet is open, also not Ctrl+K', () => {
    expect(action(press('P', { shiftKey: true, dialogOpen: true }))).toBeNull();
    expect(action(press('k', { ctrlKey: true, dialogOpen: true }))).toBeNull();
    expect(action(press(',', { ctrlKey: true, dialogOpen: true }))).toBeNull();
  });

  it('leaves browser shortcuts alone', () => {
    expect(action(press('t', { ctrlKey: true }))).toBeNull();
    expect(action(press('l', { altKey: true }))).toBeNull();
  });

  it('gives the tooltip text', () => {
    expect(withShortcut('New task', 'new-task')).toBe('New task (T)');
    expect(withShortcut('Plan', 'go-plan')).toBe('Plan (Shift+P)');
  });
});

describe('Esc on detail pages', () => {
  it('goes back on a project, goal or task page', () => {
    expect(action(press('Escape'), 'detail')).toBe('go-back');
  });

  it('does nothing in a field, over a dialog, or elsewhere', () => {
    expect(action(press('Escape', { editable: true }), 'detail')).toBeNull();
    expect(action(press('Escape', { dialogOpen: true }), 'detail')).toBeNull();
    expect(action(press('Escape'), 'global')).toBeNull();
  });

  it('keeps the other global keys on a detail page', () => {
    expect(action(press('t'), 'detail')).toBe('new-task');
  });
});

describe('session keys on Home', () => {
  it('resumes with R, completes with C and ends with E', () => {
    expect(action(press('p'), 'home')).toBe('session-pause');
    expect(action(press('r'), 'home')).toBe('session-resume');
    expect(action(press('c'), 'home')).toBe('session-complete');
    expect(action(press('e'), 'home')).toBe('session-end');
  });

  it('leaves R and C alone elsewhere, while typing and with Shift', () => {
    expect(action(press('r'), 'global')).toBeNull();
    expect(action(press('c', { editable: true }), 'home')).toBeNull();
    expect(action(press('e', { editable: true }), 'home')).toBeNull();
    expect(action(press('R', { shiftKey: true }), 'home')).toBe('go-review');
    expect(action(press('P', { shiftKey: true }), 'home')).toBe('go-plan');
  });
});

describe('To do keys on Home', () => {
  it('moves, starts, completes and opens', () => {
    expect(action(press('j'), 'home')).toBe('todo-next');
    expect(action(press('ArrowDown'), 'home')).toBe('todo-next');
    expect(action(press('k'), 'home')).toBe('todo-prev');
    expect(action(press(' '), 'home')).toBe('todo-start');
    expect(action(press('x'), 'home')).toBe('todo-complete');
    expect(action(press('Enter'), 'home')).toBe('todo-open');
    expect(action(press('t'), 'home')).toBe('new-task');
  });

  it('shows more or fewer tasks with A, not while typing or elsewhere', () => {
    expect(action(press('a'), 'home')).toBe('todo-more');
    expect(action(press('a', { editable: true }), 'home')).toBeNull();
    expect(action(press('a'), 'global')).toBeNull();
    expect(withShortcut('Show 3 more', 'todo-more')).toBe('Show 3 more (A)');
  });

  it('moves through the habits with the side arrows', () => {
    expect(action(press('ArrowLeft'), 'home')).toBe('habit-prev');
    expect(action(press('ArrowRight'), 'home')).toBe('habit-next');
  });

  it('highlights the nth habit with Shift and a digit, whatever character the layout gives', () => {
    expect(matchShortcut(press('!', { shiftKey: true, code: 'Digit1' }), 'home')).toEqual({ action: 'habit-select-n', index: 0 });
    expect(matchShortcut(press('§', { shiftKey: true, code: 'Digit3' }), 'home')).toEqual({ action: 'habit-select-n', index: 2 });
    expect(matchShortcut(press('!', { shiftKey: true, code: 'Digit1' }), 'global')).toBeNull();
  });

  it('highlights the nth task with 1–9', () => {
    expect(matchShortcut(press('3'), 'home')).toEqual({ action: 'todo-select-n', index: 2 });
    expect(matchShortcut(press('0'), 'home')).toBeNull();
  });

  it('leaves Space and Enter to a focused button', () => {
    expect(action(press(' ', { onControl: true }), 'home')).toBeNull();
    expect(action(press('Enter', { onControl: true }), 'home')).toBeNull();
  });

  it('has no To do keys elsewhere', () => {
    expect(action(press('j'))).toBeNull();
    expect(action(press('3'))).toBeNull();
  });
});

describe('focus mode keys', () => {
  it('maps pause, complete, end, leave, discard and the limit', () => {
    expect(action(press(' '), 'focus')).toBe('focus-toggle');
    expect(action(press('Enter'), 'focus')).toBe('focus-complete');
    expect(action(press('e'), 'focus')).toBe('focus-end');
    expect(action(press('Escape'), 'focus')).toBe('focus-leave');
    expect(action(press('Delete'), 'focus')).toBe('focus-discard');
    expect(action(press('l'), 'focus')).toBe('focus-limit');
    expect(action(press('+', { shiftKey: true }), 'focus')).toBe('focus-limit-up');
    expect(action(press('-'), 'focus')).toBe('focus-limit-down');
  });
});

describe('Esc releases keyboard focus', () => {
  it('releases the focus of a control in every scope, before going back or leaving', () => {
    for (const scope of ['global', 'home', 'detail', 'focus'] as const) {
      expect(action(press('Escape', { keyboardFocus: true }), scope)).toBe('release-focus');
    }
  });

  it('clears the highlight on Home, and keeps going back and leaving elsewhere', () => {
    expect(action(press('Escape'), 'home')).toBe('todo-clear');
    expect(action(press('Escape'), 'detail')).toBe('go-back');
    expect(action(press('Escape'), 'focus')).toBe('focus-leave');
  });

  it('leaves Esc to a dialog', () => {
    expect(action(press('Escape', { keyboardFocus: true, dialogOpen: true }), 'home')).toBeNull();
  });
});

describe('save a form', () => {
  const enter = { key: 'Enter', shiftKey: true, ctrlKey: false, altKey: false, metaKey: false };
  it('is Shift+Enter without other modifiers', () => {
    expect(isFormSubmitKey(enter)).toBe(true);
    expect(isFormSubmitKey({ ...enter, shiftKey: false })).toBe(false);
    expect(isFormSubmitKey({ ...enter, ctrlKey: true })).toBe(false);
    expect(isFormSubmitKey({ ...enter, altKey: true })).toBe(false);
    expect(isFormSubmitKey({ ...enter, metaKey: true })).toBe(false);
    expect(isFormSubmitKey({ ...enter, isComposing: true })).toBe(false);
    expect(isFormSubmitKey({ ...enter, key: 'a' })).toBe(false);
  });
  it('is listed under Global', () => {
    expect(SHORTCUTS.find((s) => s.action === 'save-form')).toMatchObject({ keys: 'Shift+Enter', label: 'Save a form', group: 'Global' });
  });
});
