import { describe, expect, it } from 'vitest';
import { clockTime, formatSet, lastTime, localInstant, runningMinutes, pace, parseSetDuration, plannedSets, progressOf, sessionMinutes, sessionProgress, setRows, warmupRows, toInput, validateSet, type PastSetRow, type SetValues } from './sessions.ts';

const input = (over: Partial<Record<'reps' | 'weight' | 'distance' | 'duration', string>>) => ({ reps: '', weight: '', distance: '', duration: '', ...over });
const strength = (reps: number, weightKg: number): SetValues => ({ reps, weightKg, distance: null, durationSeconds: null });

describe('sets', () => {
  it('logs a strength set', () => {
    const result = validateSet('strength', input({ reps: '8', weight: '60' }));
    expect(result).toEqual({ ok: true, values: strength(8, 60) });
    if (result.ok) expect(formatSet('strength', result.values, null)).toBe('8 × 60 kg');
    expect(validateSet('strength', input({ reps: '6', weight: '62,5' }))).toMatchObject({ values: { weightKg: 62.5 } });
  });

  it('logs an endurance set', () => {
    const result = validateSet('endurance', input({ distance: '5.2', duration: '28:40' }));
    expect(result).toEqual({ ok: true, values: { reps: null, weightKg: null, distance: 5.2, durationSeconds: 1720 } });
    if (result.ok) expect(formatSet('endurance', result.values, 'km')).toBe('5.2 km in 28:40');
  });

  it('rejects zero reps', () => {
    expect(validateSet('bodyweight', input({ reps: '0' }))).toEqual({ ok: false, error: 'Enter at least 1 rep' });
    expect(validateSet('strength', input({ reps: '2.5', weight: '10' }))).toEqual({ ok: false, error: 'Enter at least 1 rep' });
  });

  it('rejects a duration in another form', () => {
    expect(validateSet('endurance', input({ distance: '3', duration: '12' }))).toEqual({ ok: false, error: 'Enter the time as m:ss or h:mm:ss' });
    expect(parseSetDuration('1:05:00')).toBe(3900);
    expect(parseSetDuration('5:75')).toBeNull();
  });

  it('formats bodyweight reps', () => {
    expect(formatSet('bodyweight', { reps: 12, weightKg: null, distance: null, durationSeconds: null }, null)).toBe('12 reps');
  });
});

describe('pace', () => {
  it('is per km for running and per 100 m for swimming', () => {
    expect(pace(5, 27 * 60 + 30, 'km')).toBe('5:30 /km');
    expect(pace(1500, 30 * 60, 'm')).toBe('2:00 /100 m');
  });
});

describe('session length', () => {
  it('is at least one minute', () => {
    expect(sessionMinutes('2026-11-10T17:05:00Z', '2026-11-10T17:05:20Z')).toBe(1);
    expect(sessionMinutes('2026-11-10T17:05:00Z', '2026-11-10T18:10:00Z')).toBe(65);
  });
});

describe('last time', () => {
  const row = (sessionId: string, startedAt: string, position: number, reps: number, weightKg: number, exerciseId = 'bench'): PastSetRow => ({
    exerciseId,
    sessionId,
    startedAt,
    position,
    ...strength(reps, weightKg),
  });
  const rows = [
    row('full-body', '2026-11-08T17:00:00Z', 1, 6, 62.5),
    row('full-body', '2026-11-08T17:00:00Z', 0, 8, 60),
    row('older', '2026-11-01T17:00:00Z', 0, 5, 50),
    row('older', '2026-11-01T17:00:00Z', 0, 10, 0, 'dips'),
  ];

  it('takes the most recent session with the exercise, from any workout', () => {
    expect(lastTime('bench', rows)).toEqual({ sessionId: 'full-body', startedAt: '2026-11-08T17:00:00Z', sets: [strength(8, 60), strength(6, 62.5)] });
  });

  it('suggests last time in the first rows', () => {
    const first = setRows(lastTime('bench', rows)?.sets ?? [], [])[0]!;
    expect(first.kind !== 'done' && toInput(first.suggestion)).toEqual({ reps: '8', weight: '60', distance: '', duration: '' });
  });

  it('is empty when never done', () => {
    expect(lastTime('squat', rows)).toBeNull();
    expect(toInput(null)).toEqual({ reps: '', weight: '', distance: '', duration: '' });
  });
});

describe('times', () => {
  it('converts between local times and instants', () => {
    const iso = localInstant('2026-11-10', '18:05');
    expect(clockTime(iso)).toBe('18:05');
    expect(runningMinutes(iso, new Date(new Date(iso).getTime() + 35 * 60000 + 20000))).toBe(35);
  });
});

describe('timed sets', () => {
  it('takes seconds or m:ss and shows m:ss (Timed set)', () => {
    const result = validateSet('timed', input({ duration: '45' }));
    expect(result).toEqual({ ok: true, values: { reps: null, weightKg: null, distance: null, durationSeconds: 45 } });
    if (result.ok) expect(formatSet('timed', result.values, null)).toBe('0:45');
    expect(validateSet('timed', input({ duration: '1:30' }))).toMatchObject({ values: { durationSeconds: 90 } });
    expect(validateSet('timed', input({ duration: 'abc' }))).toEqual({ ok: false, error: 'Enter the time as seconds or m:ss' });
    expect(validateSet('timed', input({ duration: '0' }))).toEqual({ ok: false, error: 'Enter a time above 0:00' });
  });
});

describe('setRows', () => {
  const last = [strength(8, 60), strength(6, 62.5)];

  it('plans last time\'s sets, then one open row (Prefill the first set)', () => {
    const rows = setRows(last, []);
    expect(rows.map((r) => r.kind)).toEqual(['planned', 'planned', 'open']);
    expect(rows[0]).toMatchObject({ suggestion: strength(8, 60), last: strength(8, 60) });
    expect(rows[1]).toMatchObject({ suggestion: strength(6, 62.5), last: strength(6, 62.5) });
    expect(rows[2]).toMatchObject({ index: 2, suggestion: strength(6, 62.5), last: null });
  });

  it('shows logged sets as done with last time beside them', () => {
    const rows = setRows(last, [strength(8, 62.5)]);
    expect(rows.map((r) => r.kind)).toEqual(['done', 'planned', 'open']);
    expect(rows[0]).toMatchObject({ set: strength(8, 62.5), last: strength(8, 60) });
  });

  it('suggests this session\'s last set past last time\'s sets (Prefill past last time\'s sets, More sets than last time)', () => {
    const rows = setRows(last, [strength(8, 60), strength(8, 60), strength(8, 60)]);
    expect(rows.map((r) => r.kind)).toEqual(['done', 'done', 'done', 'open']);
    expect(rows[3]).toMatchObject({ index: 3, suggestion: strength(8, 60) });
  });

  it('has one empty open row for a new exercise (Never done)', () => {
    expect(setRows([], [])).toEqual([{ kind: 'open', index: 0, suggestion: null, last: null }]);
  });
});

describe('added weight', () => {
  const bodyweight = (weight: string, reps = '12') => validateSet('bodyweight', { reps, weight, distance: '', duration: '' });
  const text = (weight: string, reps: string) => {
    const result = bodyweight(weight, reps);
    return result.ok ? formatSet('bodyweight', result.values, null) : result.error;
  };

  it('logs a bodyweight set without added weight', () => {
    expect(text('', '12')).toBe('12 reps');
    expect(bodyweight('0')).toMatchObject({ values: { weightKg: null } });
  });

  it('logs a weighted set', () => {
    expect(text('10', '11')).toBe('11 reps at +10 kg');
    expect(text('+10', '11')).toBe('11 reps at +10 kg');
  });

  it('logs an assisted set, with either minus sign', () => {
    expect(text('-15', '10')).toBe('10 reps at −15 kg');
    expect(text('−15', '10')).toBe('10 reps at −15 kg');
  });

  it('rejects an added weight out of range', () => {
    expect(text('250', '10')).toBe('Enter an added weight from −200 to 200 kg');
    expect(bodyweight('abc')).toMatchObject({ ok: false });
  });

  it('fills the input with the signed value', () => {
    expect(toInput({ reps: 10, weightKg: -15, distance: null, durationSeconds: null }).weight).toBe('-15');
  });
});

describe('rows with a target', () => {
  const set = (reps: number, weightKg: number | null = null, warmup = false) => ({ reps, weightKg, distance: null, durationSeconds: null, warmup });
  const target = { sets: 3, repMin: 8, repMax: 12, toFailure: false, warmups: 0, progression: false, stepKg: 2.5 };

  it('plans as many rows as the target has sets', () => {
    const rows = setRows([set(10), set(9)], [], { target, suggested: null });
    expect(rows.map((r) => r.kind)).toEqual(['planned', 'planned', 'planned', 'open']);
  });

  it('carries the added weight over', () => {
    const [first] = setRows([set(10, 10)], []);
    expect(first).toMatchObject({ kind: 'planned', suggestion: { reps: 10, weightKg: 10 } });
  });

  it('puts two warm-ups first, rounded down to 2.5 kg', () => {
    const bench = { ...target, sets: 4, repMin: 6, repMax: 8, warmups: 2 };
    const suggested = Array.from({ length: 4 }, () => set(6, 62.5));
    expect(warmupRows(62.5, 2, 6).map((r) => [r.reps, r.weightKg])).toEqual([
      [6, 30],
      [6, 45],
    ]);
    const rows = setRows([set(8, 60)], [set(6, 30, true)], { target: bench, suggested });
    expect(rows.slice(0, 3)).toMatchObject([
      { kind: 'done', warmup: true, index: 0 },
      { kind: 'planned', warmup: true, index: 1, suggestion: { weightKg: 45 } },
      { kind: 'planned', index: 0, suggestion: { weightKg: 62.5 } },
    ]);
    expect(rows[2]?.warmup).toBeUndefined();
  });

  it('does not count warm-ups as work', () => {
    expect(progressOf([set(6, 30, true)], 4)).toEqual({ logged: 0, planned: 4, done: false });
  });

  it('marks an exercise done when the planned sets are logged', () => {
    const sets = Array.from({ length: 4 }, () => set(8, 60));
    expect(progressOf(sets, plannedSets('strength', { ...target, sets: 4 }, [], 0))).toEqual({ logged: 4, planned: 4, done: true });
  });

  it('is never done without a plan or last time', () => {
    expect(progressOf([set(8, 60)], plannedSets('strength', null, [], 3))).toMatchObject({ planned: 0, done: false });
    expect(plannedSets('timed', null, [], 3)).toBe(3);
  });

  it('counts all sets of the session', () => {
    expect(
      sessionProgress([
        { logged: 4, planned: 4, done: true },
        { logged: 0, planned: 12, done: false },
      ]),
    ).toEqual({ logged: 4, planned: 16 });
  });

  it('counts the logged sets of an unplanned exercise as planned in the header', () => {
    expect(
      sessionProgress([
        { logged: 4, planned: 4, done: true },
        { logged: 1, planned: 0, done: false },
      ]),
    ).toEqual({ logged: 5, planned: 5 });
  });

  it('ignores warm-ups in last time', () => {
    const row = (position: number, reps: number, weightKg: number, warmup: boolean) => ({ ...set(reps, weightKg, warmup), exerciseId: 'b', sessionId: 's1', startedAt: '2026-11-01T10:00:00Z', position });
    const rows = [row(0, 8, 30, true), row(1, 8, 45, true), row(2, 8, 60, false)];
    expect(lastTime('b', rows)?.sets).toEqual([{ reps: 8, weightKg: 60, distance: null, durationSeconds: null }]);
  });
});
