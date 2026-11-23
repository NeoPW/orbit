// Item colours (projects, goals, areas). A colour is stored as text and shown through the theme:
// - a hue value `h<hue>` or `h<hue>d` (hue 0–355 in steps of 5, `d` for the deep level), shown as
//   `oklch(var(--hue-l) var(--hue-c) <hue>)` with the theme's lightness and chroma of the level;
// - an older slot key 'pc0'..'pc7', shown as `var(--pcN)`;
// - an older fixed colour `#RRGGBB`, shown as it is.
// Switching the theme therefore recolours everything without rewriting data.

export const SLOTS = ['pc0', 'pc1', 'pc2', 'pc3', 'pc4', 'pc5', 'pc6', 'pc7'] as const;

export type Slot = (typeof SLOTS)[number];

/** True for a slot key. */
export function isSlot(value: unknown): value is Slot {
  return typeof value === 'string' && (SLOTS as readonly string[]).includes(value);
}

/** The CSS colour of a slot: `var(--pc3)`. */
export function slotColor(key: Slot): string {
  return `var(--${key})`;
}

export type HueLevel = 'regular' | 'deep';

export interface HueColor {
  /** Degrees, a multiple of 5 from 0 to 355. */
  hue: number;
  level: HueLevel;
}

/** Hue steps: 0, 5, … 355. */
export const HUE_STEP = 5;
export const HUES = Array.from({ length: 360 / HUE_STEP }, (_, i) => i * HUE_STEP);

/** The hue colour of a stored value, or null for anything else. */
export function parseHue(value: string | null | undefined): HueColor | null {
  const match = /^h(\d{1,3})(d?)$/.exec(value ?? '');
  if (!match) return null;
  const hue = Number(match[1]);
  if (hue >= 360 || hue % HUE_STEP !== 0) return null;
  return { hue, level: match[2] ? 'deep' : 'regular' };
}

/** The stored value of a hue colour: `h140` or `h140d`. */
export function formatHue({ hue, level }: HueColor): string {
  return `h${hue}${level === 'deep' ? 'd' : ''}`;
}

const isHex = (value: string | null | undefined): value is string => /^#[0-9a-fA-F]{6}$/.test(value ?? '');

/** The CSS colour of a stored value (hue, slot or hex), or null when there is none or it is unknown. */
export function itemColor(value: string | null | undefined): string | null {
  const hue = parseHue(value);
  if (hue) return hue.level === 'deep' ? `oklch(var(--hue-deep-l) var(--hue-deep-c) ${hue.hue})` : `oklch(var(--hue-l) var(--hue-c) ${hue.hue})`;
  if (isSlot(value)) return slotColor(value);
  return isHex(value) ? value : null;
}

/** FNV-1a (32 bit) of a string. */
function fnv1a(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

/** The slot a project without its own colour shows, derived from its id (the same on every device). */
export function derivedSlot(id: string): Slot {
  return SLOTS[fnv1a(id) % SLOTS.length] as Slot;
}

/** The stored colour a project shows: its own, else its derived slot. */
export function projectStoredColor(project: { id: string; color: string | null }): string {
  return itemColor(project.color) ? (project.color as string) : derivedSlot(project.id);
}

/** The CSS colour of a project: its own, else its derived slot. */
export function projectColor(project: { id: string; color: string | null }): string {
  return itemColor(projectStoredColor(project)) as string;
}

/** The stored colour a goal shows: its own, else the slot of its position in the goal order (0-based). */
export function goalStoredColor(goal: { color: string | null }, indexInOrder: number): string {
  if (itemColor(goal.color)) return goal.color as string;
  const n = SLOTS.length;
  return SLOTS[((indexInOrder % n) + n) % n] as Slot;
}

/** The CSS colour of a goal: its own, else the slot of its position (0-based). */
export function goalColor(goal: { color: string | null }, indexInOrder: number): string {
  return itemColor(goalStoredColor(goal, indexInOrder)) as string;
}

/** The CSS colour of an area; neutral for a value that is not a colour. */
export function areaColor(area: { color: string }): string {
  return itemColor(area.color) ?? 'var(--color-text-faint)';
}

// --- Distance between colours -------------------------------------------------------------------

/** Lightness and chroma of the two levels in the Slate theme (theme.css `:root`), used to measure distances. */
export const SLATE_LEVELS: Record<HueLevel, { l: number; c: number }> = {
  regular: { l: 0.76, c: 0.12 },
  deep: { l: 0.62, c: 0.1 },
};

/** The Slate theme's slot colours (theme.css `:root`), used to measure distances to older values. */
export const SLATE_SLOTS: Record<Slot, string> = {
  pc0: '#ff8f3d',
  pc1: '#4c9dff',
  pc2: '#3fd58a',
  pc3: '#9f7bff',
  pc4: '#ff6fa8',
  pc5: '#22c7cc',
  pc6: '#b6e04a',
  pc7: '#e0b878',
};

type Lab = [number, number, number];

/** OKLab of an sRGB hex colour. */
export function hexToOklab(hex: string): Lab {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363329762 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLab of a hue colour with the Slate levels. */
function hueToOklab({ hue, level }: HueColor): Lab {
  const { l, c } = SLATE_LEVELS[level];
  const angle = (hue * Math.PI) / 180;
  return [l, c * Math.cos(angle), c * Math.sin(angle)];
}

/** OKLab of a stored value as shown in Slate, or null when it is not a colour. */
function toOklab(value: string | null | undefined): Lab | null {
  const hue = parseHue(value);
  if (hue) return hueToOklab(hue);
  if (isSlot(value)) return hexToOklab(SLATE_SLOTS[value]);
  return isHex(value) ? hexToOklab(value) : null;
}

const distance = (a: Lab, b: Lab) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Every candidate colour: each hue at the regular level, then each hue at the deep level. */
const CANDIDATES: HueColor[] = HUES.flatMap((hue) => [
  { hue, level: 'regular' as const },
  { hue, level: 'deep' as const },
]);

/**
 * The candidate colour farthest from its nearest colour in `used` (stored values; others are ignored), as a stored
 * value. On a tie the lower hue wins, then regular over deep; with nothing used it is `h0`.
 */
export function farthestColor(used: readonly (string | null | undefined)[]): string {
  const points = used.map(toOklab).filter((lab): lab is Lab => lab !== null);
  let best = CANDIDATES[0] as HueColor;
  let bestDistance = -1;
  for (const candidate of CANDIDATES) {
    const lab = hueToOklab(candidate);
    const nearest = points.length ? Math.min(...points.map((p) => distance(lab, p))) : Infinity;
    // Strictly greater keeps the earlier candidate (lower hue, regular first) on a tie.
    if (nearest > bestDistance + 1e-12) {
      best = candidate;
      bestDistance = nearest;
    }
  }
  return formatHue(best);
}

/** The hue (a multiple of 5) of a stored colour as shown in Slate, for marking it on a hue strip; null for no colour. */
export function hueOf(value: string | null | undefined): number | null {
  const hue = parseHue(value);
  if (hue) return hue.hue;
  const lab = toOklab(value);
  if (!lab) return null;
  const degrees = ((Math.atan2(lab[2], lab[1]) * 180) / Math.PI + 360) % 360;
  return (Math.round(degrees / HUE_STEP) * HUE_STEP) % 360;
}

/** Colours for `count` items in order, each the farthest from those given before it. */
export function spreadColors(count: number): string[] {
  const colors: string[] = [];
  for (let i = 0; i < count; i++) colors.push(farthestColor(colors));
  return colors;
}
