import { Play } from 'lucide-react';
import type { CSSProperties } from 'react';
import { itemColor } from '../../../core/ui/colors.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import { Tile } from '../../../core/ui/components/Tile.tsx';
import { WEEKDAY_NAMES } from '../../habits/domain/habits.ts';
import type { WorkoutView } from '../data/workouts-repository.ts';
import { previewText, weekStrip, type DoneSession } from '../domain/plans.ts';
import type { SetValues } from '../domain/sessions.ts';
import { timingOf, KIND_COLORS } from '../domain/workouts.ts';
import styles from './WorkoutsScreen.module.css';

export interface NextUpProps {
  workout: WorkoutView;
  /** "today" or a weekday. */
  when: string;
  /** Last time's work sets by exercise id. */
  last: ReadonlyMap<string, readonly SetValues[]>;
  /** Starts the workout; left out while a session runs. */
  onStart?: () => void;
}

/** The workout to do next, with its exercises' targets and suggested weights (see openspec workout-plans). */
export function NextUp({ workout, when, last, onStart }: NextUpProps) {
  return (
    <Tile aria-label="Next up">
      <div className={styles.nextUp}>
        <p className={styles.eyebrow}>Next up · {when}</p>
        <h2>{workout.name}</h2>
        <ul>
          {workout.exercises.map((exercise) => {
            const timing = timingOf(exercise);
            const preview =
              exercise.kind === 'timed'
                ? `${timing.rounds} × ${timing.holdSeconds} s`
                : previewText(exercise.kind, workout.plan[exercise.id]?.target ?? null, last.get(exercise.id) ?? []);
            return (
              <li key={exercise.id} style={{ '--kind': itemColor(KIND_COLORS[exercise.kind]) } as CSSProperties}>
                <span>{exercise.name}</span>
                <span>{preview}</span>
              </li>
            );
          })}
        </ul>
        {onStart && (
          <Button variant="primary" icon={<Play />} className={styles.start} onClick={onStart}>
            Start
          </Button>
        )}
      </div>
    </Tile>
  );
}

/** The current week: what was done each day and what is still planned. */
export function ThisWeek({ workouts, done, today }: { workouts: WorkoutView[]; done: DoneSession[]; today: string }) {
  const week = weekStrip(workouts, done, today);
  return (
    <Tile aria-label="This week">
      <div className={styles.week}>
        <div className={styles.weekHead}>
          <h2>This week</h2>
          {week.planned > 0 && (
            <span>
              {week.done} of {week.planned} planned
            </span>
          )}
        </div>
        <ol>
          {week.days.map((day, i) => {
            const names = (list: { name: string }[]) => list.map((w) => w.name).join(', ');
            const says = [day.done.length > 0 && `${names(day.done)} done`, day.planned.length > 0 && `${names(day.planned)} planned`].filter(Boolean).join(', ');
            const shown = day.done[0] ?? day.planned[0];
            return (
              <li key={day.date} aria-label={`${WEEKDAY_NAMES[i]}${says ? `: ${says}` : ''}`} data-today={day.date === today || undefined}>
                <span aria-hidden="true">{WEEKDAY_NAMES[i]![0]}</span>
                <span aria-hidden="true" className={styles.day} data-done={day.done.length > 0 || undefined} data-planned={(day.done.length === 0 && day.planned.length > 0) || undefined}>
                  {shown?.name[0]}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </Tile>
  );
}
