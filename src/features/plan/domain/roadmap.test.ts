import { describe, expect, it } from 'vitest';
import { axisParts, clipBar, clusterMarks, dueByPart, fromDay, packLanes, paceOf, paceText, pxPerDay, showsDay, timelineSpan, toDay, zoomBy } from './roadmap.ts';

const span = (start: string, end: string) => ({ start: toDay(start), end: toDay(end) + 1 });

describe('days', () => {
  it('counts calendar days across both clock changes and a leap day', () => {
    expect(toDay('2026-03-30') - toDay('2026-03-28')).toBe(2);
    expect(toDay('2026-10-26') - toDay('2026-10-24')).toBe(2);
    expect(toDay('2028-03-01') - toDay('2028-02-28')).toBe(2);
    expect(fromDay(toDay('2026-03-29') + 0.5)).toBe('2026-03-29');
  });
});

describe('scale', () => {
  it('fits more days the further out', () => {
    expect(pxPerDay('month', 1050)).toBe(30);
    expect(pxPerDay('year', 1050)).toBeLessThan(pxPerDay('quarter', 1050));
  });

  it('zooms within its levels', () => {
    expect(zoomBy('quarter', 1)).toBe('month');
    expect(zoomBy('quarter', -1)).toBe('year');
    expect(zoomBy('month', 1)).toBe('month');
    expect(zoomBy('year', -1)).toBe('year');
  });

  it('covers whole months around all dates but not a mistyped year', () => {
    const today = toDay('2027-01-02');
    const { start, end } = timelineSpan([toDay('2027-05-20'), toDay('9999-01-01')], today);
    expect(fromDay(start)).toBe('2026-06-01');
    expect(fromDay(end)).toBe('2028-01-01');
  });
});

describe('axisParts', () => {
  it('labels days and marks Mondays', () => {
    const { major, minor } = axisParts('month', span('2026-12-30', '2027-01-05'));
    expect(major.map((p) => p.label)).toEqual(['December 2026', 'January 2027']);
    expect(minor.map((p) => p.label)).toEqual(['30', '31', '1', '2', '3', '4', '5']);
    expect(minor.filter((p) => p.strong).map((p) => p.label)).toEqual(['4']);
  });

  it('thins out the day numbers in narrow columns', () => {
    const monday = toDay('2027-01-04');
    const week = [0, 1, 2, 3, 4, 5, 6];
    expect(week.filter((i) => showsDay(monday + i, 17))).toEqual([0, 2, 4]);
    expect(week.every((i) => showsDay(monday + i, 30))).toBe(true);
  });

  it('starts weeks on Monday', () => {
    const { minor } = axisParts('quarter', span('2027-01-02', '2027-01-12'));
    expect(minor.map((p) => fromDay(p.start))).toEqual(['2026-12-28', '2027-01-04', '2027-01-11']);
  });

  it('shows months within years', () => {
    const { major, minor } = axisParts('year', span('2026-11-15', '2027-02-01'));
    expect(major.map((p) => p.label)).toEqual(['2026', '2027']);
    expect(minor.map((p) => p.label)).toEqual(['Nov', 'Dec', 'Jan', 'Feb']);
  });
});

describe('clipBar', () => {
  it('cuts what is outside', () => {
    expect(clipBar({ start: 0, end: 10 }, { start: 4, end: 20 })).toEqual({ start: 4, end: 10 });
    expect(clipBar({ start: 0, end: 4 }, { start: 4, end: 20 })).toBeNull();
  });
});

describe('paceOf', () => {
  const goal = { start: 100, end: 200 };

  it('measures the distance to today in days', () => {
    expect(paceOf(goal, 0.3, 150)).toMatchObject({ state: 'behind', days: -20, reached: 130, expected: 150.5 });
    expect(paceText(paceOf(goal, 0.3, 150))).toBe('20 days behind');
    expect(paceText(paceOf(goal, 0.7, 150))).toBe('20 days ahead');
    expect(paceOf(goal, 0.49, 150).state).toBe('on-pace');
  });

  it('says how far a goal is ahead or behind', () => {
    const goal = { start: toDay('2026-10-01'), end: toDay('2026-12-31') + 1 };
    const text = (progress: number) => paceText(paceOf(goal, progress, toDay('2026-11-15')));
    expect(text(0.7)).toBe('19 days ahead');
    expect(text(0.3)).toBe('18 days behind');
    expect(text(0.5)).toBe('On pace');
  });

  it('knows goals that are reached, not started or over', () => {
    expect(paceOf(goal, 1, 150).state).toBe('done');
    expect(paceOf(goal, 0, 90)).toMatchObject({ state: 'not-started', elapsed: 0 });
    expect(paceOf(goal, 0.5, 199).state).toBe('behind');
    expect(paceOf(goal, 0.5, 200)).toMatchObject({ state: 'over', elapsed: 1, expected: 200 });
  });

  it('copes with a goal of one day', () => {
    expect(paceOf({ start: 100, end: 101 }, 0, 100).state).toBe('on-pace');
  });
});

describe('marks and lanes', () => {
  it('joins marks that would cover each other', () => {
    const clusters = clusterMarks([{ x: 50 }, { x: 0 }, { x: 8 }], 10);
    expect(clusters.map((c) => [c.x, c.items.length])).toEqual([
      [4, 2],
      [50, 1],
    ]);
  });

  it('packs overlapping bars on separate lines and reuses a free one', () => {
    expect(packLanes([{ start: 20, end: 30 }, { start: 0, end: 20 }, { start: 10, end: 25 }])).toEqual([0, 0, 1]);
    expect(packLanes([])).toEqual([]);
  });

  it('collects what is due in each week', () => {
    const { minor } = axisParts('quarter', span('2027-01-04', '2027-01-17'));
    const due = ['2027-01-10', '2027-01-04', '2027-01-18'].map((date) => ({ day: toDay(date) }));
    expect(dueByPart(minor, due).map((p) => p.items.length)).toEqual([2]);
  });
});
