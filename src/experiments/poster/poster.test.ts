import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HUES, SLOTS } from '../../core/ui/colors.ts';
const css = readFileSync(new URL('./poster.css', import.meta.url), 'utf8');

// Everything on a fill is written in ink or in the muted ink mixed from both, so both must reach 4.5:1 on every fill.

type Rgb = [number, number, number];

function token(name: string): string {
  const value = new RegExp(`--${name}:\\s*([^;]+);`).exec(css)?.[1];
  if (!value) throw new Error(`poster.css has no --${name}`);
  return value;
}

const fromHex = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;

/** sRGB of an oklch colour, clipped to the gamut. */
function fromOklch(l: number, c: number, hue: number): Rgb {
  const a = c * Math.cos((hue * Math.PI) / 180);
  const b = c * Math.sin((hue * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ].map((v) => {
    const clipped = Math.min(1, Math.max(0, v));
    return clipped <= 0.0031308 ? clipped * 12.92 : 1.055 * clipped ** (1 / 2.4) - 0.055;
  }) as Rgb;
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

const level = (prefix: string, hue: number) => fromOklch(Number(token(`${prefix}-l`)), Number(token(`${prefix}-c`)), hue);

const FILLS: [string, Rgb][] = [
  ...HUES.flatMap((hue): [string, Rgb][] => [
    [`h${hue}`, level('hue', hue)],
    [`h${hue}d`, level('hue-deep', hue)],
  ]),
  ...SLOTS.map((slot): [string, Rgb] => [slot, fromHex(token(slot))]),
];

const ink = fromHex(token('ink'));
const mutedShare = Number(/--color-text-muted: color-mix\(in srgb, var\(--ink\) (\d+)%, var\(--fill\)\)/.exec(css)?.[1]) / 100;

describe('ink on a fill', () => {
  it('reaches 4.5:1 on every item colour, also when muted', () => {
    const weak = FILLS.filter(([, fill]) => {
      const muted = ink.map((v, i) => v * mutedShare + (fill[i] ?? 0) * (1 - mutedShare)) as Rgb;
      return !(contrast(ink, fill) >= 4.5 && contrast(muted, fill) >= 4.5);
    }).map(([name]) => name);
    expect(weak).toEqual([]);
  });

  it('keeps the overdue and soon badges readable on their block of ink', () => {
    for (const color of ['#ff8a7e', '#ffd23f']) {
      expect(css).toContain(`color: ${color}`);
      expect(contrast(fromHex(color), ink)).toBeGreaterThan(4.5);
    }
  });
});
