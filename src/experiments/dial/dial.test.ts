import { describe, expect, it } from 'vitest';
import { layoutDay } from '../../features/timeline/domain/day-timeline.ts';
import { angleOf, arcSpan, bodyAngles, pointAt, ringsFor, segmentPath, spreadTimes, workedMinutes } from './dial.ts';

const day = '2027-01-02';
const block = (start: string, end: string) => ({
  kind: 'block' as const,
  start: new Date(start),
  end: new Date(end),
  minutes: (new Date(end).getTime() - new Date(start).getTime()) / 60000,
});

describe('dial', () => {
  it('puts midnight at the bottom, 6 left, noon at the top and 18 right', () => {
    expect([0, 360, 720, 1080].map(angleOf)).toEqual([180, 270, 0, 90]);
    expect(pointAt(angleOf(0), 10).y).toBeCloseTo(10);
    expect(pointAt(angleOf(360), 10).x).toBeCloseTo(-10);
    expect(pointAt(angleOf(1080), 10).x).toBeCloseTo(10);
  });

  it('gives short work a minimum arc, also right before midnight', () => {
    expect(arcSpan({ startMin: 600, endMin: 602 }, 15)).toEqual({ from: 600, to: 615 });
    expect(arcSpan({ startMin: 1437, endMin: 1440 }, 15)).toEqual({ from: 1425, to: 1440 });
    expect(arcSpan({ startMin: 600, endMin: 700 }, 15)).toEqual({ from: 600, to: 700 });
  });

  it('draws only the part of today of work that crosses midnight, and counts only that', () => {
    const placed = layoutDay([block(`2027-01-01T23:00:00`, `${day}T00:30:00`), block(`${day}T23:30:00`, `2027-01-03T01:00:00`)], day);
    expect(placed.map((p) => arcSpan(p))).toEqual([
      { from: 0, to: 30 },
      { from: 1410, to: 1440 },
    ]);
    expect(workedMinutes(placed, day)).toBe(60);
  });

  it('has a ring per overlapping lane, never outside the band', () => {
    const two = ringsFor(1, { inner: 100, outer: 150 }, 4);
    expect(two).toEqual([
      { inner: 127, outer: 150 },
      { inner: 100, outer: 123 },
    ]);
    const four = ringsFor(4, { inner: 100, outer: 150 }, 4);
    expect(four).toHaveLength(4);
    expect(four[3]?.inner).toBeCloseTo(100);
  });

  it('draws long work the long way round and a whole day without collapsing', () => {
    const ring = { inner: 100, outer: 120 };
    expect(segmentPath(0, 600, ring)).toContain('A 120 120 0 0 1');
    expect(segmentPath(0, 900, ring)).toContain('A 120 120 0 1 1');
    const [start, end] = [...segmentPath(0, 1440, ring).matchAll(/1 1 (\S+ \S+)|M (\S+ \S+)/g)].map((m) => m[1] ?? m[2]);
    expect(start).not.toBe(end);
  });

  it('spreads coinciding entries and keeps them within the day', () => {
    expect(spreadTimes([665, 665, 900], 12)).toEqual([665, 677, 900]);
    expect(spreadTimes([1438, 1438], 12)).toEqual([1428, 1440]);
    expect(spreadTimes([700, 600], 12)).toEqual([700, 600]);
  });

  it('spreads habits evenly', () => {
    expect(bodyAngles(4)).toEqual([45, 135, 225, 315]);
    expect(bodyAngles(3)).toEqual([0, 120, 240]);
    expect(bodyAngles(0)).toEqual([]);
  });
});
