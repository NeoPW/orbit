import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HUES } from '../../core/ui/colors.ts';
import experiment from './experiment.ts';

const css = readFileSync(new URL('./basalt.css', import.meta.url), 'utf8');
const start = css.indexOf('html[data-exp-basalt] {');
const tokens = new Map([...css.slice(start, css.indexOf('\n}', start)).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2] ?? '']));

function token(name: string): string {
  const value = tokens.get(name);
  if (value === undefined) throw new Error(`missing ${name}`);
  return value;
}

const weigh = ([r = 0, g = 0, b = 0]: number[]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

function luminance(name: string): number {
  return weigh(
    [1, 3, 5].map((i) => {
      const c = parseInt(token(name).slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }),
  );
}

const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

function oklchToLinearRgb(l: number, c: number, hue: number): number[] {
  const a = c * Math.cos((hue * Math.PI) / 180);
  const b = c * Math.sin((hue * Math.PI) / 180);
  const l3 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m3 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s3 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
}

/** From the deepest to the lightest step of the stone. */
const STEPS = ['--basalt-well', '--color-bg', '--color-sheet', '--basalt-raised', '--basalt-float'];

describe('Basalt', () => {
  it('starts on the colour of its ground', () => {
    expect(experiment.ground).toBe(token('--color-bg'));
  });

  it('steps from the wells up to what floats', () => {
    const levels = STEPS.map(luminance);
    expect(levels).toEqual([...levels].sort((a, b) => a - b));
  });

  it.each(STEPS)('has readable text on %s', (step) => {
    for (const text of ['text', 'text-muted', 'text-faint', 'primary', 'secondary', 'red', 'amber'])
      expect(ratio(luminance(`--color-${text}`), luminance(step)), text).toBeGreaterThanOrEqual(4.5);
  });

  it('has readable text on the accent and on the status tints', () => {
    for (const [text, ground] of [
      ['--color-on-primary', '--color-primary'],
      ['--color-red', '--color-overdue-bg'],
      ['--color-amber', '--color-soon-bg'],
    ] as const)
      expect(ratio(luminance(text), luminance(ground)), text).toBeGreaterThanOrEqual(4.5);
  });

  it.each(STEPS)('has item colours of at least 3:1 on %s, inside sRGB', (step) => {
    for (let i = 0; i < 8; i++) expect(ratio(luminance(`--pc${i}`), luminance(step)), `pc${i}`).toBeGreaterThanOrEqual(3);
    for (const level of ['--hue', '--hue-deep'])
      for (const hue of HUES) {
        const rgb = oklchToLinearRgb(Number(token(`${level}-l`)), Number(token(`${level}-c`)), hue);
        expect(Math.min(...rgb), `${level} ${hue}`).toBeGreaterThanOrEqual(-1e-4);
        expect(Math.max(...rgb), `${level} ${hue}`).toBeLessThanOrEqual(1 + 1e-4);
        expect(ratio(weigh(rgb), luminance(step)), `${level} ${hue}`).toBeGreaterThanOrEqual(3);
      }
  });
});
