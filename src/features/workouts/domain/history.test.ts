import { describe, expect, it } from 'vitest';
import { bestSet, compare, e1rm, formatMoved, isNewBest, trend, weightMoved, type HistorySet } from './history.ts';

const set = (reps: number, weightKg: number | null = null, warmup = false): HistorySet => ({ reps, weightKg, distance: null, durationSeconds: null, warmup });
const sets = (reps: number[], weightKg: number | null = null) => reps.map((r) => set(r, weightKg));

describe('estimated one-rep max', () => {
  it('estimates eight reps', () => {
    expect(Math.round(e1rm(65, 8))).toBe(82);
    expect(e1rm(100, 1)).toBe(100);
  });
});

describe('best set', () => {
  it('takes the strength set with the highest estimate', () => {
    expect(bestSet('strength', [set(8, 62.5), set(6, 67.5)])).toMatchObject({ reps: 6, weightKg: 67.5 });
  });

  it('takes the bodyweight set with the most reps', () => {
    expect(bestSet('bodyweight', sets([32, 28, 32]))).toMatchObject({ reps: 32 });
  });

  it('ignores warm-ups', () => {
    expect(bestSet('strength', [set(30, 60, true), set(8, 60)])).toMatchObject({ reps: 8 });
  });

  it('has none for other types', () => {
    expect(bestSet('timed', sets([1]))).toBeNull();
  });
});

describe('new best', () => {
  it('beats a strength estimate', () => {
    expect(isNewBest('strength', [set(8, 65)], [set(8, 62.5)])).toBe(true);
    expect(isNewBest('strength', [set(8, 62.5)], [set(8, 62.5)])).toBe(false);
  });

  it('beats a weighted bodyweight set', () => {
    expect(isNewBest('bodyweight', [set(11, 10)], [set(10, 10), set(14)])).toBe(true);
  });

  it('is not one with more reps before at the same added weight', () => {
    expect(isNewBest('bodyweight', [set(11, 10)], [set(12, 10)])).toBe(false);
  });

  it('counts less assistance', () => {
    expect(isNewBest('bodyweight', [set(10, -12.5)], [set(10, -15)])).toBe(true);
  });

  it('never counts the first time', () => {
    expect(isNewBest('bodyweight', sets([20]), [])).toBe(false);
  });
});

describe('weight moved', () => {
  const strength = (list: HistorySet[], equipment: 'dumbbell' | null = null) => ({ kind: 'strength' as const, equipment, sets: list });
  const bodyweight = (list: HistorySet[]) => ({ kind: 'bodyweight' as const, equipment: null, sets: list });

  it('adds a mixed session', () => {
    const moved = weightMoved([strength(sets([8, 8, 7, 7], 62.5)), strength(sets([10, 9, 9], 40)), bodyweight(sets([11, 10, 9], 10)), bodyweight(sets([25, 22, 20]))]);
    expect(moved).toBe(3295);
    expect(formatMoved(moved)).toBe('3,295 kg');
  });

  it('counts dumbbells twice', () => {
    expect(weightMoved([strength(sets([10, 10], 22.5), 'dumbbell')])).toBe(900);
  });

  it('counts nothing for assistance or plain bodyweight', () => {
    expect(weightMoved([bodyweight(sets([10, 10], -15)), bodyweight(sets([8, 8]))])).toBe(0);
  });
});

describe('comparison with last time', () => {
  it('shows more weight', () => {
    expect(compare('strength', sets([8, 8, 7, 7], 62.5), sets([8, 8, 8, 8], 60))).toBe('↑ 2.5 kg');
  });

  it('shows more reps', () => {
    expect(compare('bodyweight', sets([11, 11, 10]), sets([10, 10, 9]))).toBe('↑ 3 reps');
  });

  it('says same', () => {
    expect(compare('strength', sets([10, 9, 9], 40), sets([10, 9, 9], 40))).toBe('same');
  });

  it('is empty without last time', () => {
    expect(compare('strength', sets([5], 40), [])).toBeNull();
  });
});

describe('trend', () => {
  const session = (day: number, list: HistorySet[]) => ({ startedAt: `2026-11-${String(day).padStart(2, '0')}T10:00:00Z`, sets: list });

  it('measures the last 20 sessions oldest first', () => {
    const list = Array.from({ length: 25 }, (_, i) => session(25 - i, [set(8, 25 - i)]));
    const points = trend(list, 'top');
    expect(points).toHaveLength(20);
    expect(points[0]!.value).toBe(6);
    expect(points.at(-1)!.value).toBe(25);
  });

  it('measures volume and reps over work sets', () => {
    const list = [session(1, [set(10, 20, true), set(8, 60), set(7, 60)])];
    expect(trend(list, 'volume')[0]!.value).toBe(900);
    expect(trend(list, 'reps')[0]!.value).toBe(15);
  });
});
