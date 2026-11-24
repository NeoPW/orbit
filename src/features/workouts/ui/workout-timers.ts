import { useSyncExternalStore } from 'react';
import { NO_TIMERS, withoutExercise, withoutSession, type RestTimer, type RunTimer, type WorkoutTimers } from '../domain/timers.ts';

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
