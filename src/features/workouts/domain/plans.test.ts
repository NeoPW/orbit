import { describe, expect, it } from 'vitest';
import type { Target } from '../../../core/db/schema.ts';
import { formatDays, formatTarget, hint, NEW_TARGET, nextUp, parseTarget, previewText, suggest, supersetGroups, weekStrip } from './plans.ts';
import type { SetValues } from './sessions.ts';

const target = (over: Partial<Target>): Target => ({ sets: 3, repMin: 8, repMax: 12, toFailure: false, warmups: 0, progression: true, stepKg: 2.5, ...over });
const sets = (reps: number[], weightKg: number | null = null): SetValues[] => reps.map((r) => ({ reps: r, weightKg, distance: null, durationSeconds: null }));
const values = (list: SetValues[] | null) => list?.map((s) => [s.reps, s.weightKg]);
const bench = target({ sets: 4, repMin: 6, repMax: 8 });

describe('targets', () => {
  const parsed = (input: Partial<typeof NEW_TARGET>, kind: 'strength' | 'bodyweight' = 'strength') => parseTarget(kind, { ...NEW_TARGET, ...input });

  it('formats a strength target', () => {
    expect(formatTarget(bench)).toBe('4 × 6–8');
  });

  it('formats a bodyweight target to failure', () => {
    expect(formatTarget(target({ toFailure: true }))).toBe('3 × 8–12 · last to failure');
  });

  it('formats a target without a top', () => {
    const result = parsed({ repMin: '10', repMax: '' }, 'bodyweight');
    expect(result.ok && formatTarget(result.target)).toBe('3 × 10+');
  });

  it('rejects a range the wrong way round', () => {
    expect(parsed({ repMin: '12', repMax: '8' })).toEqual({ ok: false, errors: { reps: 'Enter a rep range from low to high' } });
  });

  it('keeps warm-ups for strength only', () => {
    expect(parsed({ warmups: 2 })).toMatchObject({ target: { warmups: 2 } });
    expect(parsed({ warmups: 2 }, 'bodyweight')).toMatchObject({ target: { warmups: 0 } });
  });
});

describe('supersets and days', () => {
  it('groups linked exercises', () => {
    const list = [
      { name: 'Bench', next: false },
      { name: 'Dips', next: true },
      { name: 'Cable fly', next: false },
    ];
    expect(supersetGroups(list, (e) => e.next).map((g) => g.map((e) => e.name))).toEqual([['Bench'], ['Dips', 'Cable fly']]);
  });

  it('formats two days in week order', () => {
    expect(formatDays([4, 1])).toBe('Mon · Thu');
  });
});

describe('suggestion from progression', () => {
  it('goes up in weight', () => {
    expect(values(suggest('strength', bench, sets([8, 8, 8, 8], 60)))).toEqual(Array(4).fill([6, 62.5]));
  });

  it('stays when not every set reached the top', () => {
    expect(values(suggest('strength', bench, sets([8, 8, 7, 7], 62.5)))).toEqual(Array(4).fill([8, 62.5]));
  });

  it('adds bodyweight reps', () => {
    expect(values(suggest('bodyweight', target({}), sets([10, 10, 9])))).toEqual([
      [11, null],
      [11, null],
      [10, null],
    ]);
  });

  it('goes up in added weight', () => {
    expect(values(suggest('bodyweight', target({}), sets([12, 12, 12], 10)))).toEqual(Array(3).fill([8, 12.5]));
  });

  it('lowers the assistance', () => {
    expect(values(suggest('bodyweight', target({}), sets([12, 12, 12], -15)))).toEqual(Array(3).fill([8, -12.5]));
  });

  it('drops the added weight when the assistance is gone', () => {
    expect(values(suggest('bodyweight', target({}), sets([12, 12, 12], -2.5)))).toEqual(Array(3).fill([8, null]));
  });

  it('adds reps without limit when there is no top', () => {
    expect(values(suggest('bodyweight', target({ repMin: 10, repMax: null }), sets([25, 22, 20])))?.map((v) => v[0])).toEqual([26, 23, 21]);
  });

  it('uses the last set for sets past last time', () => {
    expect(values(suggest('strength', bench, sets([8, 8, 8], 60)))).toEqual(Array(4).fill([8, 60]));
  });

  it('suggests nothing with progression off', () => {
    expect(suggest('strength', { ...bench, progression: false }, sets([8, 6], 60))).toBeNull();
  });
});

describe('progression hint', () => {
  it('says when the strength weight goes up', () => {
    expect(hint('strength', bench, sets([8, 8, 8, 8], 60))).toBe('Last time 4 × 8 at 60 kg — up to 62.5 kg');
  });

  it('says what reps to aim for', () => {
    expect(hint('bodyweight', target({}), sets([10, 10, 9]))).toBe('Last time 10, 10, 9 — aim for 11');
  });

  it('says when the added weight goes up', () => {
    expect(hint('bodyweight', target({}), sets([12, 12, 12], 10))).toBe('Last time 12, 12, 12 at +10 kg — up to +12.5 kg');
  });
});

describe('next up and this week', () => {
  // 2026-11-26 is a Thursday.
  const push = { id: 'push', name: 'Push day', days: [1, 4] };
  const legs = { id: 'legs', name: 'Legs', days: [6] };
  const done = (workoutId: string, date: string) => ({ id: `${workoutId}-${date}`, workoutId, name: workoutId, date });

  it("shows today's workout", () => {
    expect(nextUp([legs, push], [], '2026-11-26')).toMatchObject({ workout: { name: 'Push day' }, when: 'today' });
  });

  it('goes on to the next day once done today', () => {
    expect(nextUp([push, legs], [done('push', '2026-11-26')], '2026-11-26')).toMatchObject({ workout: { name: 'Legs' }, when: 'Sat' });
  });

  it('shows nothing without training days', () => {
    expect(nextUp([{ ...push, days: [] }], [], '2026-11-26')).toBeNull();
  });

  it('counts the week', () => {
    const wednesday = { id: 'legs', name: 'Legs', days: [3] };
    const week = weekStrip([push, wednesday], [done('push', '2026-11-23'), done('legs', '2026-11-25')], '2026-11-26');
    expect(week).toMatchObject({ done: 2, planned: 3 });
    expect(week.days[0]).toMatchObject({ date: '2026-11-23', done: [{ workoutId: 'push' }], planned: [] });
    expect(week.days[2]?.done).toHaveLength(1);
    expect(week.days[3]).toMatchObject({ done: [], planned: [{ id: 'push' }] });
  });

  it('previews a bodyweight exercise with its suggested added weight', () => {
    expect(previewText('bodyweight', target({}), sets([12, 12, 12], 10))).toBe('3 × 8–12 · +12.5 kg');
  });
});
