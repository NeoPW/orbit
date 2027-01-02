import { describe, expect, it } from 'vitest';
import { dragRange, layoutDayLine, spread } from './day-line.ts';

const DAY = '2026-10-14';
const at = (time: string) => new Date(`${DAY}T${time}:00`);
const block = (start: string, end: string, running = false) => ({ kind: 'block' as const, start: at(start), end: at(end), running });
const mark = (time: string) => ({ kind: 'marker' as const, start: at(time), end: at(time), running: false });

describe('layoutDayLine', () => {
  it('places blocks in percent of 06:00–22:00', () => {
    const line = layoutDayLine([block('10:00', '12:00')], DAY, at('14:00'));
    expect(line.blocks[0]).toMatchObject({ left: 25, width: 12.5, lane: 0, lanes: 1 });
    expect(line.now).toBe(50);
    expect(line.hours).toHaveLength(17);
    expect(line.hours.at(-1)).toEqual({ hour: 22, left: 100 });
  });

  it('gives overlapping blocks their own lanes', () => {
    const line = layoutDayLine([block('10:00', '12:00'), block('11:00', '13:00'), block('14:00', '15:00')], DAY, at('16:00'));
    expect(line.blocks.map((b) => [b.lane, b.lanes])).toEqual([
      [0, 2],
      [1, 2],
      [0, 1],
    ]);
  });

  it('grows a running block up to now', () => {
    const line = layoutDayLine([block('10:00', '10:01', true)], DAY, at('14:00'));
    expect(line.blocks[0]).toMatchObject({ left: 25, width: 25 });
  });

  it('draws a session that has just started back from now', () => {
    const [b] = layoutDayLine([block('14:00', '14:00', true)], DAY, at('14:01')).blocks;
    const now = layoutDayLine([], DAY, at('14:01')).now;
    expect(b!.left + b!.width).toBeCloseTo(now);
  });

  it('extends the line to work and to now outside the usual hours', () => {
    const line = layoutDayLine([block('04:30', '05:00')], DAY, at('23:10'));
    expect(line.hours[0]?.hour).toBe(4);
    expect(line.hours.at(-1)?.hour).toBe(24);
    expect(line.now).toBeLessThan(100);
  });

  it('keeps ticks at the same time apart', () => {
    const [a, b] = layoutDayLine([mark('14:00'), mark('14:00')], DAY, at('15:00')).ticks;
    expect(a!.left).toBeCloseTo(49.1);
    expect(b!.left).toBeCloseTo(50.9);
  });
});

describe('ticks around now', () => {
  it('stay on their side of it', () => {
    const { ticks, now } = layoutDayLine([mark('14:00'), mark('14:01'), mark('14:05')], DAY, at('14:00'));
    expect(ticks[1]!.left).toBeCloseTo(now);
    expect(ticks[2]!.left).toBeGreaterThan(now);
  });
});

describe('spread', () => {
  it('leaves distant positions alone', () => {
    expect(spread([10, 20, 90], 2)).toEqual([10, 20, 90]);
  });

  it('joins crowds that grow into each other', () => {
    expect(spread([10, 10, 11.5], 2)).toEqual([8.5, 10.5, 12.5]);
  });

  it('stays on the line', () => {
    expect(spread([0, 0, 100, 100], 2)).toEqual([0, 2, 98, 100]);
    expect(Math.max(...spread(Array<number>(80).fill(50), 2))).toBeLessThanOrEqual(100.001);
  });
});

describe('dragRange', () => {
  const { hours } = layoutDayLine([], DAY, at('15:02'));
  const NOW = 15 * 60 + 2;
  /** Where a time is on a line of 06:00–22:00, in percent. */
  const place = (h: number, m = 0) => ((h * 60 + m - 360) / 960) * 100;

  it('reads a range in steps of 5 minutes, in either direction', () => {
    const range = { from: 13 * 60, to: 14 * 60 + 15 };
    expect(dragRange(place(13, 1), place(14, 14), hours, NOW)).toEqual(range);
    expect(dragRange(place(14, 14), place(13, 1), hours, NOW)).toEqual(range);
  });

  it('ends at now and at the start of the line', () => {
    expect(dragRange(place(14), place(18), hours, NOW)).toEqual({ from: 14 * 60, to: NOW });
    expect(dragRange(place(7), -20, hours, NOW)).toEqual({ from: 6 * 60, to: 7 * 60 });
  });

  it('is nothing after now or without a length', () => {
    expect(dragRange(place(17), place(14), hours, NOW)).toBeNull();
    expect(dragRange(place(13), place(13, 1), hours, NOW)).toBeNull();
  });
});
