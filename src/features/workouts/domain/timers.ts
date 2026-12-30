// Workout timers as pure functions of time (see openspec workouts, "Rest timer" and "Run a timed exercise"):
// nothing ticks, so a timer is right again whenever it is looked at, also after the app was in the background.
// All instants are epoch milliseconds.

/** The rest countdown after a set. */
export interface RestTimer {
  sessionId: string;
  /** The exercise whose set started it; its rest time follows changes to the countdown. */
  exerciseId: string;
  startedAt: number;
  endsAt: number;
  /** What comes after the rest, for the alert: the session exercise (null when nothing is left) and its texts. */
  next?: string | null;
  title?: string;
  body?: string;
  /** The next exercise's name, for the ongoing workout notification. */
  nextName?: string;
}

export function startRest(
  sessionId: string,
  exerciseId: string,
  seconds: number,
  now: number,
  alert?: Pick<RestTimer, 'next' | 'title' | 'body' | 'nextName'>,
): RestTimer {
  return { sessionId, exerciseId, startedAt: now, endsAt: now + seconds * 1000, ...alert };
}

/** The countdown moved by `deltaSeconds` (−15 or +15), never ending before it started. */
export function adjustRest(timer: RestTimer, deltaSeconds: number): RestTimer {
  return { ...timer, endsAt: Math.max(timer.startedAt, timer.endsAt + deltaSeconds * 1000) };
}

/**
 * The countdown after +15 s ("more") or Skip was tapped on the ongoing workout notification, `before` being the
 * countdown the notification showed. The app may have closed it meanwhile; another, newer one is left alone.
 */
export function restAfterAction(current: RestTimer | null, action: 'more' | 'skip', before: RestTimer, now: number): RestTimer | null {
  if (current && current.startedAt !== before.startedAt) return current;
  if (action === 'skip') return null;
  const next = adjustRest(current ?? before, 15);
  return next.endsAt > now ? next : null;
}

/** The countdown's whole length in seconds: what becomes the exercise's rest time after a change. */
export function restLength(timer: RestTimer): number {
  return Math.round((timer.endsAt - timer.startedAt) / 1000);
}

/** Milliseconds left, 0 once it is over. */
export function restLeft(timer: RestTimer, now: number): number {
  return Math.max(0, timer.endsAt - now);
}

/** A timed exercise's run: hold, switch, hold … ending after the last hold. */
export interface RunTimer {
  sessionId: string;
  sessionExerciseId: string;
  /** The exercise's name, for the notification at the end. */
  name: string;
  holdSeconds: number;
  rounds: number;
  switchSeconds: number;
  startedAt: number;
  /** When it was paused; null while it runs. */
  pausedAt: number | null;
  /** Milliseconds spent paused before `pausedAt`. */
  pausedMs: number;
  /** Holds already logged as sets, so none is logged twice. */
  loggedHolds: number;
}

export type RunPhase = 'hold' | 'switch' | 'done';

export interface RunState {
  phase: RunPhase;
  /** 1-based; the last round once done. */
  round: number;
  /** Milliseconds left in the phase; 0 when done. */
  left: number;
  /** Holds finished so far. */
  finishedHolds: number;
}

export function startRun(
  base: Pick<RunTimer, 'sessionId' | 'sessionExerciseId' | 'name' | 'holdSeconds' | 'rounds' | 'switchSeconds'>,
  now: number,
): RunTimer {
  return { ...base, startedAt: now, pausedAt: null, pausedMs: 0, loggedHolds: 0 };
}

/** Milliseconds counted so far, without the pauses. */
function elapsed(run: RunTimer, now: number): number {
  return Math.max(0, (run.pausedAt ?? now) - run.startedAt - run.pausedMs);
}

/** The whole run's length in milliseconds. */
function totalMs(run: RunTimer): number {
  return (run.rounds * run.holdSeconds + (run.rounds - 1) * run.switchSeconds) * 1000;
}

export function runState(run: RunTimer, now: number): RunState {
  const e = elapsed(run, now);
  if (e >= totalMs(run)) return { phase: 'done', round: run.rounds, left: 0, finishedHolds: run.rounds };
  const hold = run.holdSeconds * 1000;
  const cycle = hold + run.switchSeconds * 1000;
  const k = Math.floor(e / cycle);
  const within = e - k * cycle;
  if (within < hold) return { phase: 'hold', round: k + 1, left: hold - within, finishedHolds: k };
  return { phase: 'switch', round: k + 1, left: cycle - within, finishedHolds: k + 1 };
}

export function pauseRun(run: RunTimer, now: number): RunTimer {
  return run.pausedAt === null ? { ...run, pausedAt: now } : run;
}

export function resumeRun(run: RunTimer, now: number): RunTimer {
  return run.pausedAt === null ? run : { ...run, pausedAt: null, pausedMs: run.pausedMs + (now - run.pausedAt) };
}

/** A phase change still to come: the start of a switch, of the next hold, or the end. */
export interface PhaseChange {
  at: number;
  to: RunPhase;
  /** The round the new phase belongs to (the last round for the end). */
  round: number;
}

/** The phase changes after `now`, as instants; none while paused. */
export function phaseChanges(run: RunTimer, now: number): PhaseChange[] {
  if (run.pausedAt !== null) return [];
  const origin = run.startedAt + run.pausedMs;
  const hold = run.holdSeconds * 1000;
  const cycle = hold + run.switchSeconds * 1000;
  const changes: PhaseChange[] = [];
  for (let i = 0; i < run.rounds; i++) {
    const last = i === run.rounds - 1;
    changes.push({ at: origin + i * cycle + hold, to: last ? 'done' : 'switch', round: i + 1 });
    if (!last) changes.push({ at: origin + (i + 1) * cycle, to: 'hold', round: i + 2 });
  }
  return changes.filter((c) => c.at > now);
}

/** The device's workout timers: at most one rest countdown and one timed run. */
export interface WorkoutTimers {
  rest: RestTimer | null;
  run: RunTimer | null;
}

export const NO_TIMERS: WorkoutTimers = { rest: null, run: null };

/** The timers without those of a session (it was finished, discarded or deleted). */
export function withoutSession(timers: WorkoutTimers, sessionId: string): WorkoutTimers {
  return {
    rest: timers.rest?.sessionId === sessionId ? null : timers.rest,
    run: timers.run?.sessionId === sessionId ? null : timers.run,
  };
}

/** The timers without those of an exercise removed from a session (`exerciseId` is the exercise, the other its place in the session). */
export function withoutExercise(timers: WorkoutTimers, sessionId: string, sessionExerciseId: string, exerciseId: string): WorkoutTimers {
  return {
    rest: timers.rest?.sessionId === sessionId && timers.rest.exerciseId === exerciseId ? null : timers.rest,
    run: timers.run?.sessionExerciseId === sessionExerciseId ? null : timers.run,
  };
}
