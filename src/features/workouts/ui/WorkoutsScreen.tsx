import { Dumbbell, History, ListChecks, Play, Plus } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { useServices } from '../../../app/services.ts';
import { localToday } from '../../../core/dates/deadline.ts';
import { useFormatDate } from '../../../core/dates/useFormatDate.ts';
import { useNow, useToday } from '../../../core/dates/today.ts';
import type { Db } from '../../../core/db/drizzle.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { navigate } from '../../../core/routing/useRoute.ts';
import { Button, IconButton } from '../../../core/ui/components/Button.tsx';
import { EmptyState } from '../../../core/ui/components/EmptyState.tsx';
import { ListRow } from '../../../core/ui/components/ListRow.tsx';
import { PageHeader } from '../../../core/ui/components/PageHeader.tsx';
import { Section } from '../../../core/ui/components/Section.tsx';
import { Tile } from '../../../core/ui/components/Tile.tsx';
import { formatDuration } from '../../work-log/domain/work-log.ts';
import { listExercises, type Exercise } from '../data/exercises-repository.ts';
import { countNewBests } from '../data/history-repository.ts';
import { getRunningSession, listFinishedSince, listRecentSessions, loadLastTimeRows, startSession, type WorkoutSession } from '../data/sessions-repository.ts';
import { listWorkouts, type WorkoutView } from '../data/workouts-repository.ts';
import { weekStartOf } from '../../habits/domain/habits.ts';
import { formatDays, nextUp, supersetGroups, type DoneSession } from '../domain/plans.ts';
import { clockTime, lastTime, localInstant, runningMinutes, sessionMinutes } from '../domain/sessions.ts';
import { ExerciseSheet, KIND_OPTIONS } from './ExerciseSheet.tsx';
import { NextUp, ThisWeek } from './WorkoutPlanTiles.tsx';
import { WorkoutSheet } from './WorkoutSheet.tsx';
import styles from './WorkoutsScreen.module.css';
import sessionStyles from './SessionScreen.module.css';
import { itemColor } from '../../../core/ui/colors.ts';
import { KIND_COLORS } from '../domain/workouts.ts';

const clock = () => new Date();

function kindLabel(exercise: Exercise): string {
  const label = KIND_OPTIONS.find((o) => o.value === exercise.kind)?.label ?? exercise.kind;
  return exercise.kind === 'endurance' && exercise.distanceUnit ? `${label}, ${exercise.distanceUnit}` : label;
}

const openSession = (id: string) => navigate({ name: 'workout-session', id });

/** The exercises' names in order, those of a superset joined with "+". */
function exerciseNames(workout: WorkoutView): string {
  return supersetGroups(workout.exercises, (e) => workout.plan[e.id]?.supersetNext ?? false)
    .map((group) => group.map((e) => e.name).join(' + '))
    .join(', ');
}

async function loadScreen(db: Db, today: string) {
  const [running, workouts, recent, exercises] = await Promise.all([getRunningSession(db), listWorkouts(db), listRecentSessions(db), listExercises(db)]);
  const [week, bests, lastRows] = await Promise.all([
    listFinishedSince(db, localInstant(weekStartOf(today), '00:00')),
    countNewBests(
      db,
      recent.map((s) => s.id),
    ),
    loadLastTimeRows(
      db,
      workouts.flatMap((w) => w.exercises.map((e) => e.id)),
      '',
    ),
  ]);
  const done: DoneSession[] = week.map((s) => ({ id: s.id, workoutId: s.workoutId, name: s.name, date: localToday(new Date(s.startedAt)) }));
  const last = new Map(exercises.map((e) => [e.id, lastTime(e.id, lastRows)?.sets ?? []]));
  return { running, workouts, recent, exercises, done, bests, last };
}

/** The running session: its name and running time, counting live, and Continue. */
function RunningTile({ session }: { session: WorkoutSession }) {
  const now = useNow(15000);
  return (
    <Tile aria-label="Running session">
      <div className={styles.running}>
        <div className={styles.runningText}>
          <span className={styles.runningName}>{session.name}</span>
          <span className={styles.runningTime}>{formatDuration(runningMinutes(session.startedAt, now))}</span>
        </div>
        <Button variant="primary" icon={<Play />} onClick={() => openSession(session.id)}>
          Continue
        </Button>
      </div>
    </Tile>
  );
}

/** The phone's Workouts screen: the running session, what is next and this week, workouts, recent sessions and exercises. */
export function WorkoutsScreen() {
  const { db } = useServices();
  const today = useToday();
  const formatDate = useFormatDate();
  const data = useLiveQuery((database) => loadScreen(database, today), [today]);
  const [workoutSheet, setWorkoutSheet] = useState<{ workout?: WorkoutView } | null>(null);
  const [exerciseSheet, setExerciseSheet] = useState(false);
  const newWorkout = () => setWorkoutSheet({});
  const newExercise = () => setExerciseSheet(true);
  const canStart = data !== undefined && data.running === undefined;
  const start = (workoutId: string | null) => void startSession(db, clock, workoutId).then(openSession);
  const upcoming = data && nextUp(data.workouts, data.done, today);

  return (
    <div className={styles.page}>
      <PageHeader
        title="Workouts"
        actions={
          canStart && (
            <Button icon={<Play />} onClick={() => start(null)}>
              Empty session
            </Button>
          )
        }
      />
      {data?.running && <RunningTile session={data.running} />}
      {upcoming && (
        <NextUp workout={upcoming.workout} when={upcoming.when} last={data.last} onStart={canStart ? () => start(upcoming.workout.id) : undefined} />
      )}
      {data && <ThisWeek workouts={data.workouts} done={data.done} today={today} />}
      <Section
        title="Workouts"
        count={data?.workouts.length}
        actions={
          <Button variant="ghost" icon={<Plus />} onClick={newWorkout}>
            New workout
          </Button>
        }
      >
        {data && data.workouts.length === 0 && (
          <EmptyState
            icon={Dumbbell}
            text="No workouts"
            action={
              <Button variant="primary" icon={<Plus />} onClick={newWorkout}>
                New workout
              </Button>
            }
          />
        )}
        {data && data.workouts.length > 0 && (
          <Tile>
            <div className={styles.list}>
              {data.workouts.map((workout) => (
                <ListRow
                  key={workout.id}
                  title={workout.name}
                  meta={
                    <>
                      {workout.days.length > 0 && <span>{formatDays(workout.days)}</span>}
                      <span>{exerciseNames(workout)}</span>
                    </>
                  }
                  onOpen={() => setWorkoutSheet({ workout })}
                  trailing={canStart && <IconButton label={`Start ${workout.name}`} tooltip="none" icon={<Play />} onClick={() => start(workout.id)} />}
                />
              ))}
            </div>
          </Tile>
        )}
      </Section>
      <Section title="Recent sessions" count={data?.recent.length}>
        {data && data.recent.length === 0 && <EmptyState icon={History} text="No finished sessions yet" />}
        {data && data.recent.length > 0 && (
          <Tile>
            <div className={styles.list}>
              {data.recent.map((session) => (
                <ListRow
                  key={session.id}
                  title={session.name}
                  meta={
                    <>
                      <span>{formatDate(localToday(new Date(session.startedAt)))}</span>
                      <span>
                        {clockTime(session.startedAt)}–{clockTime(session.endedAt ?? session.startedAt)}
                      </span>
                      <span>{formatDuration(sessionMinutes(session.startedAt, session.endedAt ?? session.startedAt))}</span>
                    </>
                  }
                  trailing={
                    data.bests.has(session.id) && (
                      <span className={styles.badge}>
                        {data.bests.get(session.id)} {data.bests.get(session.id) === 1 ? 'best' : 'bests'}
                      </span>
                    )
                  }
                  onOpen={() => navigate({ name: 'workout-summary', id: session.id })}
                />
              ))}
            </div>
          </Tile>
        )}
      </Section>
      <Section
        title="Exercises"
        count={data?.exercises.length}
        actions={
          <Button variant="ghost" icon={<Plus />} onClick={newExercise}>
            New exercise
          </Button>
        }
      >
        {data && data.exercises.length === 0 && (
          <EmptyState
            icon={ListChecks}
            text="No exercises"
            action={
              <Button variant="primary" icon={<Plus />} onClick={newExercise}>
                New exercise
              </Button>
            }
          />
        )}
        {data && data.exercises.length > 0 && (
          <Tile>
            <div className={styles.list}>
              {data.exercises.map((exercise) => (
                <ListRow
                  key={exercise.id}
                  leading={<span className={sessionStyles.kindDot} style={{ '--kind': itemColor(KIND_COLORS[exercise.kind]) } as CSSProperties} aria-hidden="true" />}
                  title={exercise.name}
                  meta={kindLabel(exercise)}
                  onOpen={() => navigate({ name: 'exercise-history', id: exercise.id })}
                />
              ))}
            </div>
          </Tile>
        )}
      </Section>
      {workoutSheet && <WorkoutSheet workout={workoutSheet.workout} onClose={() => setWorkoutSheet(null)} />}
      {exerciseSheet && <ExerciseSheet onClose={() => setExerciseSheet(false)} />}
    </div>
  );
}
