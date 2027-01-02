import { useEffect } from 'react';
import type { FocusAction, PlanAction, ShortcutMatch, TodoAction } from './keys.ts';

export type ScreenMatch = ShortcutMatch & { action: TodoAction | FocusAction | PlanAction };
export type ScreenHandler = (match: ScreenMatch) => void;

let current: ScreenHandler | null = null;

/** The handler of the screen that is shown (Home, Plan's Roadmap, focus mode), or null. */
export function screenHandler(): ScreenHandler | null {
  return current;
}

/** Lets the shown screen handle its own keys (null: none at the moment); the shortcut provider still decides which key is which. */
export function useScreenShortcuts(handler: ScreenHandler | null): void {
  // Registered after every render, so the handler always sees the latest state.
  useEffect(() => {
    current = handler;
    return () => {
      if (current === handler) current = null;
    };
  });
}
