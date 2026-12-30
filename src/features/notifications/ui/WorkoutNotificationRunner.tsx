import { useEffect, useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { clearWorkoutNotification, onWorkoutAction, showWorkoutNotification, takeWorkoutActions } from '../../../platform/notify.ts';
import { setRestSeconds } from '../../workouts/data/exercises-repository.ts';
import { getRunningSession } from '../../workouts/data/sessions-repository.ts';
import { applyRestActions, useWorkoutTimers } from '../../workouts/ui/workout-timers.ts';
import { workoutNotification } from '../domain/android-plan.ts';

const clock = () => new Date();

/**
 * On Android: keeps the ongoing workout notification of the running session (also when it changes through a sync) and
 * applies the +15 s and Skip tapped on it. Renders nothing.
 */
export function WorkoutNotificationRunner(): null {
  const { db } = useServices();
  // Wrapped, so that `undefined` means loading and `session: null` means none runs.
  const running = useLiveQuery(async (database) => ({ session: (await getRunningSession(database)) ?? null }), []);
  const { rest } = useWorkoutTimers();
  /** Counts up to show the notification again once the countdown has ended. */
  const [ended, setEnded] = useState(0);

  useEffect(() => {
    const take = () => {
      if (document.visibilityState === 'hidden') return;
      void takeAndApply();
    };
    const takeAndApply = async () => {
      for (const { exerciseId, seconds } of applyRestActions(await takeWorkoutActions(), Date.now())) {
        await setRestSeconds(db, clock, exerciseId, seconds);
      }
    };
    // The event also comes while the app is in the background but alive.
    const stop = onWorkoutAction(() => void takeAndApply().catch(() => {}));
    void takeAndApply().catch(() => {});
    document.addEventListener('visibilitychange', take);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', take);
    };
  }, [db]);

  useEffect(() => {
    if (running === undefined) return;
    const { session } = running;
    if (!session) {
      void clearWorkoutNotification().catch(() => {});
      return;
    }
    const notification = workoutNotification(session, rest, Date.now());
    void showWorkoutNotification(notification).catch(() => {});
    if (!notification.rest) return;
    const timer = setTimeout(() => setEnded((n) => n + 1), notification.rest.endsAt - Date.now() + 50);
    return () => clearTimeout(timer);
  }, [running, rest, ended]);

  return null;
}
