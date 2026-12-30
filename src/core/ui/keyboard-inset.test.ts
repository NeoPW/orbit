import { describe, expect, it } from 'vitest';
import { keyboardInset } from './keyboard-inset.ts';

describe('keyboard inset', () => {
  it('is what the visual viewport lost, rounded', () => {
    expect(keyboardInset(914, 578)).toBe(336);
    expect(keyboardInset(914.3, 577.8)).toBe(337);
  });

  it('ignores small differences', () => {
    expect(keyboardInset(914, 914)).toBe(0);
    expect(keyboardInset(914, 840)).toBe(0);
    expect(keyboardInset(914, 920)).toBe(0);
  });

  it('counts a panned viewport', () => {
    expect(keyboardInset(914, 578, 100)).toBe(236);
  });
});
