import { describe, expect, it } from 'vitest';
import type { PlanEntry, Target } from '../../../core/db/schema.ts';
import { afterSet, currentExercise, exerciseState, restAlert, upNext, type FlowExercise, type LoggedSet } from './flow.ts';
import type { LastTime, SetValues } from './sessions.ts';

const target = (over: Partial<Target> = {}): Target => ({ sets: 4, repMin: 6, repMax: 8, toFailure: false, warmups: 0, progression: false, stepKg: 2.5, ...over });
const set = (reps: number, weightKg: number | null = null, createdAt = ''): LoggedSet => ({ reps, weightKg, distance: null, durationSeconds: null, warmup: false, createdAt });
const exercise = (id: string, over: Partial<FlowExercise> & { target?: Target; superset?: boolean } = {}): FlowExercise => {
  const plan: PlanEntry = { target: over.target ?? target(), supersetNext: over.superset ?? false };
  return { id, name: id, kind: 'strength', plan, restSeconds: null, holdSeconds: null, rounds: null, switchSeconds: null, sets: [], ...over };
};
const last = (sets: SetValues[]): LastTime => ({ sessionId: 's', startedAt: '2026-11-01T10:00:00Z', sets });
const state = (e: FlowExercise, sets?: SetValues[]) => exerciseState(e, sets ? last(sets) : null);

describe('exercise state', () => {
  it('starts with the warm-ups, and with work once it has started', () => {
    const bench = exercise('Bench', { target: target({ warmups: 2 }) });
    expect(state(bench, [set(8, 60)]).current).toMatchObject({ warmup: true, index: 0 });
    expect(state({ ...bench, sets: [set(8, 60)] }, [set(8, 60)]).current).toMatchObject({ index: 1 });
    expect(state({ ...bench, sets: [set(8, 60)] }, [set(8, 60)]).current.warmup).toBeUndefined();
  });

  it('expands the exercise logged most recently while it is not done', () => {
    const a = state(exercise('A', { sets: [set(8, 1, '10:00')] }));
    const b = state(exercise('B', { sets: [set(8, 1, '10:05')] }));
    expect(currentExercise([a, b])).toBe('B');
    const done = state(exercise('B', { target: target({ sets: 1 }), sets: [set(8, 1, '10:05')] }));
    expect(currentExercise([a, done])).toBeNull();
  });
});

describe('next in plan', () => {
  const full = target({ sets: 1 });

  it('goes to the next exercise that is not done', () => {
    const list = [state(exercise('Bench', { target: full, sets: [set(8)] })), state(exercise('Overhead'))];
    expect(upNext(list, 'Bench')?.exercise.name).toBe('Overhead');
  });

  it('has nothing next once all are done', () => {
    const list = [state(exercise('Bench', { target: full, sets: [set(8)] }))];
    expect(upNext(list, 'Bench')).toBeNull();
  });
});

describe('after a set', () => {
  const dips = (sets: LoggedSet[] = [set(10)]) => state(exercise('Dips', { kind: 'bodyweight', superset: true, sets }));
  const fly = (sets: LoggedSet[] = []) => state(exercise('Cable fly', { sets }));

  it('has no rest inside a superset and goes to the next member', () => {
    expect(afterSet([dips(), fly()], 'Dips', false)).toEqual({ rest: null, goTo: 'Cable fly' });
  });

  it('rests after the group and goes back to its first member', () => {
    const result = afterSet([dips(), fly([set(12, 15)])], 'Cable fly', false);
    expect(result).toMatchObject({ rest: { seconds: 90, next: 'Dips' }, goTo: 'Dips' });
  });

  it('starts no rest for a warm-up set', () => {
    expect(afterSet([state(exercise('Bench'))], 'Bench', true)).toEqual({ rest: null, goTo: null });
  });

  it('rests with the exercise time and announces the next set', () => {
    const bench = state(exercise('Bench press', { restSeconds: 120, sets: [set(8, 62.5), set(8, 62.5), set(8, 62.5)] }), Array(4).fill(set(8, 60)));
    expect(afterSet([bench], 'Bench press', false).rest).toMatchObject({
      seconds: 120,
      title: 'Rest over — Bench press, set 4',
      body: '8 × 60 kg · last time 8 × 60 kg',
    });
  });
});

describe('rest alert text', () => {
  it('gives the suggestion and last time', () => {
    const progression = target({ progression: true, repMin: 6, repMax: 8 });
    const bench = state(exercise('Bench press', { target: progression, sets: [set(8, 62.5), set(8, 62.5), set(8, 62.5)] }), [set(8, 62.5), set(8, 62.5), set(7, 62.5), set(8, 60)]);
    expect(restAlert(bench)).toEqual({ title: 'Rest over — Bench press, set 4', body: '8 × 62.5 kg · last time 8 × 60 kg' });
  });

  it('says to failure for the last set of a target to failure', () => {
    const pullups = state(exercise('Pull-ups', { kind: 'bodyweight', target: target({ sets: 3, toFailure: true }), sets: [set(10), set(10)] }), [set(11), set(10), set(9)]);
    expect(restAlert(pullups)).toEqual({ title: 'Rest over — Pull-ups, set 3', body: 'to failure · last time 9 reps' });
  });
});
