import { describe, expect, it } from 'vitest';
import { NO_TIMERS, adjustRest, pauseRun, phaseChanges, restLeft, restLength, resumeRun, runState, startRest, startRun, withoutExercise, withoutSession, type RunTimer } from './timers.ts';

const at = (h: number, m: number, s: number) => new Date(2026, 10, 24, h, m, s).getTime();

describe('rest timer', () => {
  it('counts down the rest time (Starts after a set)', () => {
    const rest = startRest('s', 'bench', 90, at(18, 5, 0));
    expect(restLeft(rest, at(18, 5, 0))).toBe(90_000);
    expect(restLeft(rest, at(18, 6, 0))).toBe(30_000);
    expect(restLeft(rest, at(18, 7, 0))).toBe(0);
  });

  it('moves by 15 seconds and reports the new length (Longer rest remembered)', () => {
    const rest = adjustRest(adjustRest(startRest('s', 'bench', 90, at(18, 5, 0)), 15), 15);
    expect(restLeft(rest, at(18, 5, 0))).toBe(120_000);
    expect(restLength(rest)).toBe(120);
    expect(restLength(adjustRest(startRest('s', 'bench', 10, 0), -15))).toBe(0);
  });
});

describe('timed run', () => {
  const stretch = (now: number): RunTimer =>
    startRun({ sessionId: 's', sessionExerciseId: 'x', name: 'Hamstring stretch', holdSeconds: 30, rounds: 3, switchSeconds: 10 }, now);
  const start = at(10, 0, 0);

  it('holds, switches and ends after the last hold (Three rounds)', () => {
    const run = stretch(start);
    expect(runState(run, at(10, 0, 18))).toEqual({ phase: 'hold', round: 1, left: 12_000, finishedHolds: 0 });
    expect(runState(run, at(10, 0, 30))).toEqual({ phase: 'switch', round: 1, left: 10_000, finishedHolds: 1 });
    expect(runState(run, at(10, 0, 40))).toEqual({ phase: 'hold', round: 2, left: 30_000, finishedHolds: 1 });
    expect(runState(run, at(10, 1, 49))).toMatchObject({ phase: 'hold', round: 3, finishedHolds: 2 });
    expect(runState(run, at(10, 1, 50))).toEqual({ phase: 'done', round: 3, left: 0, finishedHolds: 3 });
  });

  it('has two finished holds during the second switch (Stopped early)', () => {
    expect(runState(stretch(start), at(10, 1, 15))).toMatchObject({ phase: 'switch', round: 2, finishedHolds: 2 });
  });

  it('holds the countdown while paused (Paused)', () => {
    const paused = pauseRun(stretch(start), at(10, 0, 18));
    expect(runState(paused, at(10, 1, 18))).toMatchObject({ phase: 'hold', left: 12_000 });
    const resumed = resumeRun(paused, at(10, 1, 18));
    expect(runState(resumed, at(10, 1, 18))).toMatchObject({ phase: 'hold', round: 1, left: 12_000 });
    expect(runState(resumed, at(10, 1, 30))).toMatchObject({ phase: 'switch', round: 1 });
  });

  it('is done with all holds when looked at after the end (Back from the background)', () => {
    expect(runState(stretch(start), at(10, 30, 0))).toMatchObject({ phase: 'done', finishedHolds: 3 });
  });

  it('lists the phase changes still to come, none while paused', () => {
    const run = startRun({ sessionId: 's', sessionExerciseId: 'x', name: 'Hamstring stretch', holdSeconds: 30, rounds: 2, switchSeconds: 10 }, start);
    expect(phaseChanges(run, start)).toEqual([
      { at: at(10, 0, 30), to: 'switch', round: 1 },
      { at: at(10, 0, 40), to: 'hold', round: 2 },
      { at: at(10, 1, 10), to: 'done', round: 2 },
    ]);
    expect(phaseChanges(run, at(10, 0, 35)).map((c) => c.to)).toEqual(['hold', 'done']);
    expect(phaseChanges(pauseRun(run, at(10, 0, 5)), at(10, 0, 5))).toEqual([]);
  });
});

describe('clearing timers', () => {
  const rest = startRest('s1', 'bench', 90, 0);
  const run = startRun({ sessionId: 's1', sessionExerciseId: 'se-stretch', name: 'Stretch', holdSeconds: 30, rounds: 3, switchSeconds: 10 }, 0);

  it('drops the timers of a finished session (Finished session)', () => {
    expect(withoutSession({ rest, run }, 's1')).toEqual(NO_TIMERS);
    expect(withoutSession({ rest, run }, 'other')).toEqual({ rest, run });
  });

  it('drops the timers of a removed exercise only', () => {
    expect(withoutExercise({ rest, run }, 's1', 'se-bench', 'bench')).toEqual({ rest: null, run });
    expect(withoutExercise({ rest, run }, 's1', 'se-stretch', 'stretch')).toEqual({ rest, run: null });
  });
});

describe('rest alert', () => {
  it('keeps what comes next and its text, also after a change', () => {
    const alert = { next: 'se-1', title: 'Rest over — Bench press, set 4', body: '8 × 62.5 kg · last time 8 × 60 kg' };
    expect(adjustRest(startRest('s', 'bench', 90, 0, alert), 15)).toMatchObject({ ...alert, endsAt: 105000 });
  });
});
