import { describe, expect, it } from 'vitest';
import { KIND_COLORS, addableExercises, clampRest, moveDown, moveUp, parseTiming, remove, restSecondsOf, timingOf, validateExercise, validateWorkout } from './workouts.ts';

describe('exercise validation', () => {
  it('requires a name', () => {
    expect(validateExercise('  ', [])).toEqual({ name: 'Enter a name' });
  });

  it('rejects a duplicate name ignoring case and spaces', () => {
    expect(validateExercise(' bench press ', ['Bench press'])).toEqual({ name: 'An exercise with this name exists' });
    expect(validateExercise('Squat', ['Bench press'])).toEqual({});
  });
});

describe('workout validation', () => {
  it('requires at least one exercise', () => {
    expect(validateWorkout('Push day', [])).toEqual({ exercises: 'Add at least one exercise' });
    expect(validateWorkout('Push day', ['a'])).toEqual({});
  });
});

describe('exercise list', () => {
  it('moves an exercise up', () => {
    expect(moveUp(['bench', 'ohp', 'dips'], 2)).toEqual(['bench', 'dips', 'ohp']);
    expect(moveUp(['bench', 'ohp'], 0)).toEqual(['bench', 'ohp']);
  });

  it('moves down and removes', () => {
    expect(moveDown(['a', 'b', 'c'], 0)).toEqual(['b', 'a', 'c']);
    expect(moveDown(['a', 'b'], 1)).toEqual(['a', 'b']);
    expect(remove(['a', 'b', 'c'], 1)).toEqual(['a', 'c']);
  });

  it('does not offer an exercise twice', () => {
    const all = [{ id: 'a' }, { id: 'b' }];
    expect(addableExercises(all, ['a'])).toEqual([{ id: 'b' }]);
  });
});

describe('exercise run and rest', () => {
  it('uses the defaults when nothing is stored', () => {
    expect(restSecondsOf({ restSeconds: null })).toBe(90);
    expect(timingOf({ holdSeconds: null, rounds: null, switchSeconds: null })).toEqual({ holdSeconds: 30, rounds: 3, switchSeconds: 10 });
  });

  it('keeps a rest time within 15 seconds and 10 minutes', () => {
    expect(clampRest(5)).toBe(15);
    expect(clampRest(120)).toBe(120);
    expect(clampRest(1000)).toBe(600);
  });

  it('reads the run from the form', () => {
    expect(parseTiming({ hold: '0:45', rounds: '4', switchTime: '10' })).toEqual({ ok: true, timing: { holdSeconds: 45, rounds: 4, switchSeconds: 10 } });
    expect(parseTiming({ hold: 'x', rounds: '0', switchTime: '' })).toEqual({
      ok: false,
      errors: { hold: 'Enter the hold as seconds or m:ss', rounds: 'Enter 1 to 20 rounds', switchTime: 'Enter the switch as seconds or m:ss' },
    });
  });

  it('gives every type its own colour', () => {
    expect(new Set(Object.values(KIND_COLORS)).size).toBe(4);
  });
});
