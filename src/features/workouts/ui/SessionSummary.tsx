import { CircleCheck, Dumbbell, Trophy } from 'lucide-react';
import { useEffect, type CSSProperties } from 'react';
import { localToday } from '../../../core/dates/deadline.ts';
import { useFormatDate } from '../../../core/dates/useFormatDate.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { navigate, useRoute } from '../../../core/routing/useRoute.ts';
import { itemColor } from '../../../core/ui/colors.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import { EmptyState } from '../../../core/ui/components/EmptyState.tsx';
import { formatDuration } from '../../work-log/domain/work-log.ts';
import { loadSessionSummary, type SessionSummaryData } from '../data/history-repository.ts';
import { compare, e1rm, formatMoved, newBestSet, totals } from '../domain/history.ts';
import { clockTime, sessionMinutes } from '../domain/sessions.ts';
import { KIND_COLORS } from '../domain/workouts.ts';
import styles from './SessionSummary.module.css';
import { setText } from './set-fields.ts';

const toWorkouts = () => navigate({ name: 'workouts' });

function Figure({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={styles.figure}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Summary({ data }: { data: SessionSummaryData }) {
  const formatDate = useFormatDate();
  const { view, earlier } = data;
  const { session } = view;
  const ended = session.endedAt ?? session.startedAt;
  const minutes = formatDuration(sessionMinutes(session.startedAt, ended));
  const { sets, reps, moved } = totals(view.exercises);
  const rows = view.exercises.map((exercise) => {
    const before = earlier.get(exercise.exerciseId) ?? [];
    const best = newBestSet(exercise.kind, exercise.sets, before.flatMap((s) => s.sets));
    const warmups = exercise.sets.filter((s) => s.warmup).length;
    return { exercise, best, warmups, change: compare(exercise.kind, exercise.sets, before.at(-1)?.sets ?? []) };
  });
  const links = [data.habit && `Habit "${data.habit}" checked`, session.logEntryId && `${minutes} logged ${data.loggedTo ? `to ${data.loggedTo}` : 'as work'}`].filter(Boolean);

  return (
    <div className={styles.summary}>
      <header className={styles.header}>
        <CircleCheck aria-hidden="true" />
        <h1>{session.name} done</h1>
        <p>
          {formatDate(localToday(new Date(session.startedAt)))} · {clockTime(session.startedAt)}–{clockTime(ended)}
        </p>
      </header>
      <div className={styles.figures}>
        <Figure label="Time" value={minutes} />
        <Figure label="Sets" value={sets} />
        <Figure label="Reps" value={reps} />
        {moved > 0 && <Figure label="Moved" value={formatMoved(moved)} />}
      </div>
      {rows.map(
        ({ exercise, best }) =>
          best && (
            <section key={exercise.id} className={styles.best} aria-label={`New best for ${exercise.name}`}>
              <Trophy aria-hidden="true" />
              <div>
                <strong>New best</strong>
                <span>
                  {exercise.name} {setText(exercise, best)}
                  {exercise.kind === 'strength' && ` · est. 1RM ${Math.round(e1rm(best.weightKg ?? 0, best.reps ?? 0))} kg`}
                </span>
              </div>
            </section>
          ),
      )}
      {rows.length > 0 && (
        <ul className={styles.list}>
          {rows.map(({ exercise, warmups, change }) => (
            <li key={exercise.id} style={{ '--kind': itemColor(KIND_COLORS[exercise.kind]) } as CSSProperties}>
              <div>
                <span>{exercise.name}</span>
                <span className={styles.sets}>
                  {exercise.sets
                    .filter((s) => !s.warmup)
                    .map((s) => setText(exercise, s))
                    .join(', ')}
                  {warmups > 0 && ` · ${warmups} ${warmups === 1 ? 'warm-up' : 'warm-ups'}`}
                </span>
              </div>
              {change && <span className={change.startsWith('↑') ? styles.up : styles.change}>{change}</span>}
            </li>
          ))}
        </ul>
      )}
      {links.length > 0 && <p className={styles.links}>{links.join(' · ')}</p>}
      <div className={styles.actions}>
        <Button onClick={() => navigate({ name: 'workout-session', id: session.id })}>Edit</Button>
        <Button variant="primary" onClick={toWorkouts}>
          Done
        </Button>
      </div>
    </div>
  );
}

/** What a finished session achieved (see openspec exercise-history, "Session summary"). */
export function SessionSummary() {
  const route = useRoute();
  const id = route.name === 'workout-summary' ? route.id : '';
  // Wrapped, so that `undefined` means loading and `summary: null` means the session is gone.
  const data = useLiveQuery(async (db) => ({ summary: (await loadSessionSummary(db, id)) ?? null }), [id]);
  const running = data?.summary?.view.session.endedAt === null;

  // A running session has no summary yet.
  useEffect(() => {
    if (running) navigate({ name: 'workout-session', id }, { replace: true });
  }, [running, id]);

  if (!data || running) return null;
  if (!data.summary) {
    return (
      <EmptyState
        icon={Dumbbell}
        text="This session no longer exists"
        action={
          <Button variant="primary" onClick={toWorkouts}>
            Workouts
          </Button>
        }
      />
    );
  }
  return <Summary data={data.summary} />;
}
