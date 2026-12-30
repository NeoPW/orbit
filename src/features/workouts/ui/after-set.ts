import type { SessionExerciseView } from '../data/sessions-repository.ts';
import { afterSet, exerciseState, type ExerciseState } from '../domain/flow.ts';
import type { SetValues } from '../domain/sessions.ts';
import { startRest } from '../domain/timers.ts';
import { setLoggedFeedback } from './feedback.ts';
import { setRest } from './workout-timers.ts';

/**
 * After a set was logged: a short tap and, in a running session, the rest countdown (see openspec workouts, "Rest
 * timer" and "Supersets"). `states` are those before the set. Returns the exercise the focus view goes on to.
 */
export function afterLogged(
  states: readonly ExerciseState<SessionExerciseView>[],
  exercise: SessionExerciseView,
  values: SetValues,
  warmup: boolean,
  running: boolean,
): string | null {
  setLoggedFeedback();
  if (!running) return null;
  const set = { ...values, warmup, createdAt: new Date().toISOString() };
  // The live data arrives a moment later, so the new set is added here.
  const next = states.map((s) =>
    s.exercise.id === exercise.id ? exerciseState({ ...s.exercise, sets: [...s.exercise.sets, set as SessionExerciseView['sets'][number]] }, s.last) : s,
  );
  const { rest, goTo } = afterSet(next, exercise.id, warmup);
  if (rest) {
    const { seconds, ...alert } = rest;
    setRest(startRest(exercise.sessionId, exercise.exerciseId, seconds, Date.now(), alert));
  }
  return goTo;
}
