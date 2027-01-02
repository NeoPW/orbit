export const MIN_WIDTH = 200;
export const MAX_WIDTH = 360;
export const DEFAULT_WIDTH = 264;

export interface AtlasPrefs {
  width: number;
  /** The narrow rail, chosen with the toggle. */
  rail: boolean;
  /** Keys of the tree that are not in their usual state, see `buildAtlas`. */
  toggled: string[];
}

export function clampWidth(width: number): number {
  return Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width)));
}

/** The stored preferences; anything missing or unreadable becomes the default. */
export function parsePrefs(stored: string | null): AtlasPrefs {
  let value: Partial<Record<keyof AtlasPrefs, unknown>> = {};
  try {
    value = (JSON.parse(stored ?? '{}') as typeof value | null) ?? {};
  } catch {
    // Unreadable: defaults.
  }
  return {
    width: typeof value.width === 'number' && Number.isFinite(value.width) ? clampWidth(value.width) : DEFAULT_WIDTH,
    rail: value.rail === true,
    toggled: Array.isArray(value.toggled) ? value.toggled.filter((key): key is string => typeof key === 'string') : [],
  };
}

const KEY = 'orbit-atlas';

export function readPrefs(): AtlasPrefs {
  try {
    return parsePrefs(localStorage.getItem(KEY));
  } catch {
    return parsePrefs(null);
  }
}

/** Kept on this device only. */
export function writePrefs(prefs: AtlasPrefs): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
}
