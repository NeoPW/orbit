import { useEffect, useRef } from 'react';
import { useServices } from '../../../app/services.ts';
import { useNow } from '../../../core/dates/today.ts';
import { logSet } from '../data/sessions-repository.ts';
import { runState, type RunPhase, type RunTimer } from '../domain/timers.ts';
import { phaseFeedback, runEndFeedback } from './feedback.ts';
import { getTimers, setRun } from './workout-timers.ts';

const clock = () => new Date();

/** A phase change noticed later than this (the app was away) passes without a sound. */
const LATE_MS = 1500;

/**
 * Keeps a timed run going while the session screen is open, wherever the run is shown: logs each finished hold once,
 * sounds at each change and ends the run when everything is logged.
 */
export function RunLogger({ run }: { run: RunTimer }) {
  const { db } = useServices();
  const now = useNow(200).getTime();
  const state = runState(run, now);
  const previous = useRef<RunPhase | null>(null);

  // Log the holds finished since the last look, once each: the count is stored before the sets are written.
  // The store's run is read (not the prop), so a second run of the effect never logs the same holds again.
  useEffect(() => {
    const current = getTimers().run;
    if (!current || current.startedAt !== run.startedAt || state.finishedHolds <= current.loggedHolds) return;
    const count = state.finishedHolds - current.loggedHolds;
    setRun(state.phase === 'done' ? null : { ...current, loggedHolds: state.finishedHolds });
    for (let i = 0; i < count; i++) {
      void logSet(db, clock, run.sessionExerciseId, { reps: '', weight: '', distance: '', duration: String(run.holdSeconds) });
    }
  }, [db, run, state.finishedHolds, state.phase]);

  // A sound on each change seen live; none for the first look or changes missed while away.
  useEffect(() => {
    const before = previous.current;
    previous.current = state.phase;
    if (before === null || before === state.phase) return;
    const lateBy = state.phase === 'done' ? 0 : (state.phase === 'hold' ? run.holdSeconds : run.switchSeconds) * 1000 - state.left;
    if (lateBy > LATE_MS) return;
    if (state.phase === 'done') runEndFeedback();
    else phaseFeedback(state.phase);
  }, [state.phase, state.left, run.holdSeconds, run.switchSeconds]);

  // Done with every hold already logged (or nothing to log): the run is over.
  useEffect(() => {
    if (state.phase === 'done' && state.finishedHolds <= run.loggedHolds) setRun(null);
  }, [state.phase, state.finishedHolds, run.loggedHolds]);

  return null;
}
