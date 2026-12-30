import { Pause, Play, Square } from 'lucide-react';
import { useNow } from '../../../core/dates/today.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import type { SessionExerciseView } from '../data/sessions-repository.ts';
import { formatSetDuration } from '../domain/sessions.ts';
import { pauseRun, resumeRun, runState, startRun, type RunPhase, type RunTimer } from '../domain/timers.ts';
import { timingOf } from '../domain/workouts.ts';
import { phaseFeedback } from './feedback.ts';
import { setRun, useWorkoutTimers } from './workout-timers.ts';
import styles from './SessionScreen.module.css';

const PHASE_LABEL: Record<RunPhase, string> = { hold: 'Hold', switch: 'Switch', done: 'Done' };

/** The running run: phase, round and time left, large. The sets are logged by `RunLogger`. */
function Running({ run }: { run: RunTimer }) {
  const now = useNow(200).getTime();
  const state = runState(run, now);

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
  if (run && run.sessionExerciseId === exercise.id) return <Running key={run.startedAt} run={run} />;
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
