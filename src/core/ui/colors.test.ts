import { describe, expect, it } from 'vitest';
import {
  HUES,
  SLATE_SLOTS,
  areaColor,
  farthestColor,
  formatHue,
  goalColor,
  hexToOklab,
  hueOf,
  isSlot,
  itemColor,
  parseHue,
  projectColor,
  slotColor,
  spreadColors,
} from './colors.ts';

describe('slots', () => {
  it('renders a slot as a CSS variable', () => {
    expect(slotColor('pc3')).toBe('var(--pc3)');
    expect(isSlot('pc7')).toBe(true);
    expect(isSlot('pc8')).toBe(false);
    expect(isSlot('#FB7185')).toBe(false);
  });
});

describe('projectColor', () => {
  it('uses the stored slot', () => {
    expect(projectColor({ id: 'x', color: 'pc6' })).toBe('var(--pc6)');
  });

  it('derives a stable slot from the id when none is stored (Older project)', () => {
    const a = projectColor({ id: 'project-1', color: null });
    expect(a).toMatch(/^var\(--pc[0-7]\)$/);
    expect(projectColor({ id: 'project-1', color: null })).toBe(a);
    const spread = new Set(Array.from({ length: 40 }, (_, i) => projectColor({ id: `id-${i}`, color: null })));
    expect(spread.size).toBeGreaterThan(4);
  });

  it('ignores an unknown stored value', () => {
    expect(projectColor({ id: 'a', color: 'bogus' })).toBe(projectColor({ id: 'a', color: null }));
  });
});

describe('goalColor', () => {
  it('uses a stored slot', () => {
    expect(goalColor({ color: 'pc1' }, 5)).toBe('var(--pc1)');
  });

  it('keeps a legacy hex colour as it is (Older goal colour)', () => {
    expect(goalColor({ color: '#FB7185' }, 3)).toBe('#FB7185');
  });

  it('uses the slot of its position without its own colour (Goal without a colour)', () => {
    expect(goalColor({ color: null }, 0)).toBe('var(--pc0)');
    expect(goalColor({ color: null }, 2)).toBe('var(--pc2)');
    expect(goalColor({ color: null }, 9)).toBe('var(--pc1)');
  });
});

describe('hue values', () => {
  it('parses and formats both levels', () => {
    expect(parseHue('h140')).toEqual({ hue: 140, level: 'regular' });
    expect(parseHue('h140d')).toEqual({ hue: 140, level: 'deep' });
    expect(formatHue({ hue: 5, level: 'deep' })).toBe('h5d');
  });

  it('rejects values off the steps or out of range', () => {
    for (const value of ['h141', 'h360', 'hx', 'pc1', '#FB7185', null]) expect(parseHue(value)).toBeNull();
  });
});

describe('itemColor', () => {
  it('shows a hue through the theme tokens of its level (Same hue in every theme)', () => {
    expect(itemColor('h140')).toBe('oklch(var(--hue-l) var(--hue-c) 140)');
    expect(itemColor('h140d')).toBe('oklch(var(--hue-deep-l) var(--hue-deep-c) 140)');
  });

  it('keeps slots and older fixed colours (Older colour)', () => {
    expect(itemColor('pc3')).toBe('var(--pc3)');
    expect(itemColor('#60A5FA')).toBe('#60A5FA');
    expect(itemColor('bogus')).toBeNull();
    expect(itemColor(null)).toBeNull();
  });

  it('is used for projects, goals and areas', () => {
    expect(projectColor({ id: 'a', color: 'h20d' })).toBe(itemColor('h20d'));
    expect(goalColor({ color: 'h20' }, 4)).toBe(itemColor('h20'));
    expect(areaColor({ color: '#60A5FA' })).toBe('#60A5FA');
    expect(areaColor({ color: 'h0' })).toBe(itemColor('h0'));
  });
});

describe('farthestColor', () => {
  const lab = (value: string) => {
    const hue = parseHue(value);
    if (!hue) return hexToOklab(isSlot(value) ? SLATE_SLOTS[value] : value);
    const c = hue.level === 'deep' ? 0.1 : 0.12;
    const l = hue.level === 'deep' ? 0.62 : 0.76;
    const a = (hue.hue * Math.PI) / 180;
    return [l, c * Math.cos(a), c * Math.sin(a)];
  };
  const dist = (x: number[], y: number[]) => Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!);
  const nearest = (value: string, used: string[]) => Math.min(...used.map((u) => dist(lab(value), lab(u))));

  it('starts with hue 0 at the regular level (First item)', () => {
    expect(farthestColor([])).toBe('h0');
    expect(farthestColor([null, 'bogus'])).toBe('h0');
  });

  it('is at least as far from the used colours as every other candidate (Far from the others)', () => {
    const used = ['h0', 'pc1', 'h200d', '#60A5FA', 'h90'];
    const picked = farthestColor(used);
    const best = nearest(picked, used);
    for (const hue of HUES)
      for (const level of ['regular', 'deep'] as const) expect(nearest(formatHue({ hue, level }), used)).toBeLessThanOrEqual(best + 1e-9);
  });

  it('prefers the opposite hue at the other level', () => {
    expect(farthestColor(['h0'])).toBe('h180d');
  });

  it('takes the lower hue on a tie', () => {
    // Hues 0 and 180 (deep) are equally far from 90 and 270.
    expect(farthestColor(['h90', 'h270'])).toBe('h0d');
  });
});

describe('spreadColors', () => {
  it('gives 15 different colours, the same every time', () => {
    const colors = spreadColors(15);
    expect(new Set(colors).size).toBe(15);
    expect(spreadColors(15)).toEqual(colors);
  });
});

describe('hueOf', () => {
  it('gives the hue of hue values and of older colours', () => {
    expect(hueOf('h140d')).toBe(140);
    expect(hueOf('pc1')).toBeGreaterThan(220);
    expect(hueOf('pc1')).toBeLessThan(280);
    expect(hueOf('bogus')).toBeNull();
  });
});
