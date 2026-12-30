import { useEffect, type CSSProperties } from 'react';
import { useServices } from '../../../app/services.ts';
import { useNow } from '../../../core/dates/today.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import { setRestSeconds } from '../data/exercises-repository.ts';
import { formatSetDuration } from '../domain/sessions.ts';
import { adjustRest, restLeft, restLength, type RestTimer } from '../domain/timers.ts';
import { restEndFeedback } from './feedback.ts';
import { setRest, useWorkoutTimers } from './workout-timers.ts';
import styles from './SessionScreen.module.css';

const clock = () => new Date();

/** A countdown that ended longer ago than this (while the app was away) closes without a sound. */
const LATE_MS = 3000;

function Countdown({ rest }: { rest: RestTimer }) {
  const { db } = useServices();
  const now = useNow(250).getTime();
  const left = restLeft(rest, now);
  const length = rest.endsAt - rest.startedAt;

  useEffect(() => {
    if (left > 0) return;
    if (now - rest.endsAt <= LATE_MS) restEndFeedback();
    setRest(null);
  }, [left, now, rest.endsAt]);

  function adjust(delta: number) {
    const next = adjustRest(rest, delta);
    if (restLeft(next, Date.now()) === 0) return setRest(null);
    setRest(next);
    void setRestSeconds(db, clock, rest.exerciseId, restLength(next));
  }

  return (
    <div className={styles.restBar} data-dock role="timer" aria-label={`Rest, ${formatSetDuration(left / 1000)} left`}>
      <div className={styles.restInfo}>
        <span className={styles.restLabel}>Rest</span>
        <span className={styles.restTime}>{formatSetDuration(Math.ceil(left / 1000))}</span>
      </div>
      <div className={styles.restProgress} aria-hidden="true">
        <span style={{ '--done': length > 0 ? 1 - left / length : 1 } as CSSProperties} />
      </div>
      <div className={styles.restActions}>
        <Button onClick={() => adjust(-15)} className={styles.touch}>
          −15
        </Button>
        <Button onClick={() => adjust(15)} className={styles.touch}>
          +15
        </Button>
        <Button variant="ghost" onClick={() => setRest(null)} className={styles.touch}>
          Skip
        </Button>
      </div>
    </div>
  );
}

/** The rest countdown of this session in a bar at the bottom of the screen (see openspec workouts, "Rest timer"). */
export function RestBar({ sessionId }: { sessionId: string }) {
  const { rest } = useWorkoutTimers();
  if (!rest || rest.sessionId !== sessionId) return null;
  return <Countdown key={rest.startedAt} rest={rest} />;
}
