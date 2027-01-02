import { describe, expect, it } from 'vitest';
import { mayFade, roomOf } from './room.ts';

const min = 60_000;

describe('roomOf', () => {
  it('fills with the worked share of the limit and says what is left', () => {
    expect(roomOf(10 * min, 40)).toMatchObject({ state: 'within', time: '10:00', level: 0.25, edge: '30:00 left', edgeAbove: false, bands: 0 });
  });

  it('puts the label above a low level', () => {
    expect(roomOf(min, 25).edgeAbove).toBe(true);
    expect(roomOf(0, 25).level).toBe(0);
  });

  it('shows two times that add up to the limit between whole seconds', () => {
    expect(roomOf(10_400, 1)).toMatchObject({ time: '0:10', edge: '0:50 left' });
  });

  it('is over only after the limit, and stays full', () => {
    expect(roomOf(25 * min, 25)).toMatchObject({ state: 'within', level: 1, edge: '0:00 left' });
    expect(roomOf(27 * min + 10_000, 25)).toMatchObject({ state: 'over', level: 1, edge: '+2:10 over 25 min' });
  });

  it('leaves a band per completed 25 minutes without a limit', () => {
    expect(roomOf(25 * min - 1, null)).toMatchObject({ state: 'open', bands: 0, edge: null });
    expect(roomOf(80 * min, null)).toMatchObject({ bands: 3, bandHeight: 10 });
  });

  it('makes the bands thinner when the stack would leave the window', () => {
    const { bands, bandHeight } = roomOf(500 * min, null);
    expect(bands).toBe(20);
    expect(bands * bandHeight).toBe(100);
  });
});

describe('mayFade', () => {
  const free = { paused: false, reducedMotion: false, open: false, keyboardFocus: false };
  it('holds the controls for each reason', () => {
    expect(mayFade(free)).toBe(true);
    for (const reason of Object.keys(free)) expect(mayFade({ ...free, [reason]: true })).toBe(false);
  });
});
