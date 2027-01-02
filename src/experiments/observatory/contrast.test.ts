import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The brightest pixel of the pictures as measured by make-pictures.py stays below this relative luminance.
const BRIGHTEST = 0.08;

const css = readFileSync(new URL('./observatory.css', import.meta.url), 'utf8');

/** Every value a token is given, in order: for surfaces first the opaque one, then the glass. */
const values = (token: string) => [...css.matchAll(new RegExp(`${token}: ([^;]+);`, 'g'))].map((match) => match[1] as string);

type Color = { rgb: number[]; alpha: number };

function parse(value: string): Color {
  if (value.startsWith('#')) return { rgb: [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)), alpha: 1 };
  const [r = 0, g = 0, b = 0, alpha = 1] = (value.match(/[\d.]+/g) ?? []).map(Number);
  return { rgb: [r, g, b], alpha };
}

const linear = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const luminance = ([r = 0, g = 0, b = 0]: number[]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
const over = (top: Color, below: number[]) => top.rgb.map((c, i) => c * top.alpha + (below[i] as number) * (1 - top.alpha));
const contrast = (a: number[], b: number[]) => {
  const [dark = 0, light = 0] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

const grey = Math.round(255 * (1.055 * BRIGHTEST ** (1 / 2.4) - 0.055));
const sky = [grey, grey, grey];
const tile = over(parse(values('--color-surface')[1] as string), sky);
const raised = over(parse(values('--color-surface-raised')[1] as string), tile);
const hovered = over(parse(values('--color-surface-hover')[0] as string), tile);

const text = ['--color-text', '--color-text-muted', '--color-text-faint', '--color-primary', '--color-red', '--color-amber'].flatMap(values);
const items = Array.from({ length: 8 }, (_, i) => `--pc${i}`).flatMap(values);

describe('Observatory over the brightest part of a picture', () => {
  it.each(text)('%s reads on the bare picture, on glass and on a control', (color) => {
    for (const ground of [sky, tile, raised, hovered]) expect(contrast(parse(color).rgb, ground)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(items)('the item colour %s reads on glass', (color) => {
    expect(contrast(parse(color).rgb, tile)).toBeGreaterThanOrEqual(4.5);
  });
});
