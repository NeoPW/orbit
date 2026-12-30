import { useSyncExternalStore } from 'react';
import { NO_TIMERS, restAfterAction, restLength, withoutExercise, withoutSession, type RestTimer, type RunTimer, type WorkoutTimers } from '../domain/timers.ts';

// The device's workout timers (see openspec workouts, "Timers kept on the device"): kept in memory and in
// localStorage so a reload keeps them, never synced. Listeners are told about every change.

const KEY = 'orbit.workoutTimers';

function load(): WorkoutTimers {
  try {
    const stored = globalThis.localStorage?.getItem(KEY);
    if (!stored) return NO_TIMERS;
    const parsed = JSON.parse(stored) as Partial<WorkoutTimers>;
    return { rest: parsed.rest ?? null, run: parsed.run ?? null };
  } catch {
    return NO_TIMERS;
  }
}

let timers: WorkoutTimers = load();
const listeners = new Set<() => void>();

function set(next: WorkoutTimers): void {
  timers = next;
  try {
    if (next.rest || next.run) globalThis.localStorage?.setItem(KEY, JSON.stringify(next));
    else globalThis.localStorage?.removeItem(KEY);
  } catch {
    // Without storage the timers still work until the app is closed.
  }
  for (const listener of listeners) listener();
}

export function getTimers(): WorkoutTimers {
  return timers;
}

export function subscribeTimers(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setRest(rest: RestTimer | null): void {
  set({ ...timers, rest });
}

export function setRun(run: RunTimer | null): void {
  set({ ...timers, run });
}

/** A tap on the ongoing workout notification: +15 s or Skip, with the countdown it showed (as JSON). */
export interface RestAction {
  action: 'more' | 'skip';
  timer: string;
}

/**
 * Applies the notification's taps, in order, to the rest countdown. Returns the rest times that +15 s changed, to be
 * kept for their exercises as in the app.
 */
export function applyRestActions(actions: readonly RestAction[], now: number): { exerciseId: string; seconds: number }[] {
  const longer = new Map<string, number>();
  for (const { action, timer } of actions) {
    const before = JSON.parse(timer) as RestTimer;
    const next = restAfterAction(timers.rest, action, before, now);
    // A countdown that already ran out still changes the exercise's rest time by this tap.
    if (action === 'more') {
      const seconds = (longer.get(before.exerciseId) ?? restLength(before)) + 15;
      longer.set(before.exerciseId, seconds);
    }
    if (next !== timers.rest) setRest(next);
  }
  return [...longer].map(([exerciseId, seconds]) => ({ exerciseId, seconds }));
}

/** Stops the timers of a finished, discarded or deleted session. */
export function clearSessionTimers(sessionId: string): void {
  set(withoutSession(timers, sessionId));
}

/** Stops the timers of an exercise removed from a session. */
export function clearExerciseTimers(sessionId: string, sessionExerciseId: string, exerciseId: string): void {
  set(withoutExercise(timers, sessionId, sessionExerciseId, exerciseId));
}

/** The current timers; re-renders on every change. */
export function useWorkoutTimers(): WorkoutTimers {
  return useSyncExternalStore(subscribeTimers, getTimers, getTimers);
}
