import { describe, expect, it } from 'vitest';
import { edgeScroll, pressStep } from './useLongPressDrag.ts';

describe('pressStep', () => {
  const from = { x: 100, y: 200 };

  it('picks the row up when the time is reached', () => {
    expect(pressStep(from, { type: 'time' })).toBe('pick');
  });

  it('waits while the finger stays within 8 px and cancels beyond', () => {
    expect(pressStep(from, { type: 'move', x: 105, y: 206 })).toBe('wait');
    expect(pressStep(from, { type: 'move', x: 100, y: 209 })).toBe('cancel');
    expect(pressStep(from, { type: 'move', x: 91, y: 200 })).toBe('cancel');
  });

  it('cancels on release and when the browser takes the gesture', () => {
    expect(pressStep(from, { type: 'up' })).toBe('cancel');
    expect(pressStep(from, { type: 'cancel' })).toBe('cancel');
  });
});

describe('edgeScroll', () => {
  it('scrolls only near the edges, faster closer to them', () => {
    expect(edgeScroll(400, 0, 800)).toBe(0);
    expect(edgeScroll(32, 0, 800)).toBe(-5);
    expect(edgeScroll(800, 0, 800)).toBe(10);
    expect(edgeScroll(900, 0, 800)).toBe(10);
  });
});
