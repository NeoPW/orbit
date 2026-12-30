import { describe, expect, it } from 'vitest';
import { lockAxis, startsAtEdge, swipeOutcome } from './swipe.ts';

describe('swipe', () => {
  it('leaves touches at the screen edges to Back', () => {
    expect(startsAtEdge(23, 390)).toBe(true);
    expect(startsAtEdge(367, 390)).toBe(true);
    expect(startsAtEdge(24, 390)).toBe(false);
    expect(startsAtEdge(366, 390)).toBe(false);
  });

  it('locks the direction after 10 px', () => {
    expect(lockAxis(9, 3)).toBe('pending');
    expect(lockAxis(-12, 4)).toBe('horizontal');
    expect(lockAxis(8, 12)).toBe('vertical');
  });

  it('acts past 35% of the width or on a quick flick, else springs back', () => {
    expect(swipeOutcome(130, 360, 0)).toBe('right');
    expect(swipeOutcome(-130, 360, 0)).toBe('left');
    expect(swipeOutcome(100, 360, 0.1)).toBeNull();
    expect(swipeOutcome(60, 360, 1)).toBe('right');
    expect(swipeOutcome(-60, 360, -1)).toBe('left');
    expect(swipeOutcome(60, 360, -1)).toBeNull();
    expect(swipeOutcome(20, 360, 1)).toBeNull();
  });
});
