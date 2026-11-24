import { Pause, Play, Square } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useServices } from '../../../app/services.ts';
import { useNow } from '../../../core/dates/today.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import { logSet, type SessionExerciseView } from '../data/sessions-repository.ts';
import { formatSetDuration } from '../domain/sessions.ts';
import { pauseRun, resumeRun, runState, startRun, type RunPhase, type RunTimer } from '../domain/timers.ts';
import { timingOf } from '../domain/workouts.ts';
import { phaseFeedback, runEndFeedback } from './feedback.ts';
import { getTimers, setRun, useWorkoutTimers } from './workout-timers.ts';
import styles from './SessionScreen.module.css';

const clock = () => new Date();

/** A phase change noticed later than this (the app was away) passes without a sound. */
const LATE_MS = 1500;

const PHASE_LABEL: Record<RunPhase, string> = { hold: 'Hold', switch: 'Switch', done: 'Done' };

/** The running run: phase, round and time left, large; logs each finished hold once and sounds at each change. */
function Running({ exercise, run }: { exercise: SessionExerciseView; run: RunTimer }) {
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
      void logSet(db, clock, exercise.id, { reps: '', weight: '', distance: '', duration: String(run.holdSeconds) });
    }
  }, [db, exercise.id, run, state.finishedHolds, state.phase]);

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

  const paused = run.pausedAt !== null;
  return (
    <div className={`${styles.runner} ${state.phase === 'switch' ? styles.runnerSwitch : ''}`} role="timer" aria-label={`${PHASE_LABEL[state.phase]}, round ${state.round} of ${run.rounds}`}>
      <div className={styles.runnerPhase}>
        <span>{paused ? 'Paused' : PHASE_LABEL[state.phase]}</span>
        <span className={styles.runnerRound}>
          Round {state.round} of {run.rounds}
        </span>
      </div>
      <span className={styles.runnerTime}>{formatSetDuration(Math.ceil(state.left / 1000))}</span>
      <div className={styles.runnerActions}>
        <Button icon={paused ? <Play /> : <Pause />} onClick={() => setRun(paused ? resumeRun(run, Date.now()) : pauseRun(run, Date.now()))} className={styles.touch}>
          {paused ? 'Resume' : 'Pause'}
        </Button>
        <Button variant="ghost" icon={<Square />} onClick={() => setRun(null)} className={styles.touch}>
          Stop
        </Button>
      </div>
    </div>
  );
}

/** A timed exercise's run (see openspec workouts, "Run a timed exercise"): its settings and Start, or the running run. */
export function TimedRunner({ exercise }: { exercise: SessionExerciseView }) {
  const { run } = useWorkoutTimers();
  const timing = timingOf(exercise);
  if (run && run.sessionExerciseId === exercise.id) return <Running key={run.startedAt} exercise={exercise} run={run} />;
  return (
    <div className={styles.runnerIdle}>
      <span className={styles.last}>
        {timing.rounds} × {formatSetDuration(timing.holdSeconds)} hold · {formatSetDuration(timing.switchSeconds)} switch
      </span>
      <Button
        variant="primary"
        icon={<Play />}
        className={styles.touch}
        onClick={() => {
          phaseFeedback('hold');
          setRun(startRun({ sessionId: exercise.sessionId, sessionExerciseId: exercise.id, name: exercise.name, ...timing }, Date.now()));
        }}
      >
        Start
      </Button>
    </div>
  );
}
