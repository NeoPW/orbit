import { describe, expect, it } from 'vitest';
import { dragCloses } from './drag.ts';

describe('dragging a sheet down', () => {
  it('closes past a quarter of its height', () => {
    expect(dragCloses(101, 400, 0)).toBe(true);
    expect(dragCloses(99, 400, 0)).toBe(false);
  });

  it('closes on a quick flick', () => {
    expect(dragCloses(40, 400, 0.8)).toBe(true);
    expect(dragCloses(10, 400, 0.8)).toBe(false);
  });

  it('stays open when the drag is taken back or goes up', () => {
    expect(dragCloses(200, 400, -0.5)).toBe(false);
    expect(dragCloses(0, 400, 1)).toBe(false);
  });
});
