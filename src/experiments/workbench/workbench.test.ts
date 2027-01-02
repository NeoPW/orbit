import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import experiment from './experiment.ts';

const css = readFileSync(new URL('./workbench.css', import.meta.url), 'utf8');
const token = (name: string) => {
  const value = new RegExp(`${name}: (#[0-9a-f]{6});`).exec(css)?.[1];
  if (!value) throw new Error(`missing ${name}`);
  return value;
};

function luminance(name: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(token(name).slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [low = 0, high = 0] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

describe('Workbench', () => {
  it('starts on the colour of its ground', () => {
    expect(experiment.ground).toBe(token('--color-bg'));
  });

  it.each(['--color-bg', '--color-sidebar', '--color-surface-raised'])('has readable text on %s', (ground) => {
    for (const text of ['text', 'text-muted', 'text-faint', 'primary', 'secondary', 'red', 'amber'])
      expect(ratio(`--color-${text}`, ground), text).toBeGreaterThanOrEqual(4.5);
  });

  it('has readable text on filled controls and status chips', () => {
    expect(ratio('--color-on-primary', '--color-primary')).toBeGreaterThanOrEqual(4.5);
    expect(ratio('--color-red', '--color-overdue-bg')).toBeGreaterThanOrEqual(4.5);
    expect(ratio('--color-amber', '--color-soon-bg')).toBeGreaterThanOrEqual(4.5);
  });
});
