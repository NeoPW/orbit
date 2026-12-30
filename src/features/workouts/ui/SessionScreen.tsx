import { Dumbbell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { localToday } from '../../../core/dates/deadline.ts';
import type { Db } from '../../../core/db/drizzle.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { navigate, useRoute } from '../../../core/routing/useRoute.ts';
import { leaveScreen } from '../../../core/ui/back-button.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import { ConfirmDialog } from '../../../core/ui/components/ConfirmDialog.tsx';
import { DateField } from '../../../core/ui/components/DateField.tsx';
import { EmptyState } from '../../../core/ui/components/EmptyState.tsx';
import fieldStyles from '../../../core/ui/components/TextField.module.css';
import { TimeField } from '../../../core/ui/components/TimeField.tsx';
import { keepScreenOn } from '../../../platform/notify.ts';
import { listExercises, type Exercise } from '../data/exercises-repository.ts';
import {
  deleteSession,
  discardSession,
  finishSession,
  getSession,
  loadLastTimeRows,
  updateFinishedSession,
  type WorkoutSession,
} from '../data/sessions-repository.ts';
import { exerciseState } from '../domain/flow.ts';
import { clockTime, lastTime, localInstant, sessionProgress } from '../domain/sessions.ts';
import { FinishSheet } from './FinishSheet.tsx';
import { FocusView } from './FocusView.tsx';
import { RestBar } from './RestBar.tsx';
import { RunLogger } from './RunLogger.tsx';
import { SessionHeader } from './SessionHeader.tsx';
import { SessionList } from './SessionList.tsx';
import styles from './SessionScreen.module.css';
import { clearSessionTimers, useWorkoutTimers } from './workout-timers.ts';

const clock = () => new Date();
const toWorkouts = () => navigate({ name: 'workouts' });

async function loadSession(db: Db, id: string) {
  const view = await getSession(db, id);
  if (!view) return { view: undefined, lastRows: [], exercises: [] as Exercise[] };
  const [lastRows, exercises] = await Promise.all([
    loadLastTimeRows(
      db,
      view.exercises.map((e) => e.exerciseId),
      id,
    ),
    listExercises(db),
  ]);
  return { view, lastRows, exercises };
}

/** Date, start and end of a finished session; saved together, also correcting its log entry. */
function FinishedTimes({ session }: { session: WorkoutSession }) {
  const { db } = useServices();
  const [date, setDate] = useState<string | null>(localToday(new Date(session.startedAt)));
  const [start, setStart] = useState<string | null>(clockTime(session.startedAt));
  const [end, setEnd] = useState<string | null>(clockTime(session.endedAt ?? session.startedAt));
  const [valid, setValid] = useState({ date: true, start: true, end: true });
  const [error, setError] = useState<string | null>(null);
  const changed = date !== localToday(new Date(session.startedAt)) || start !== clockTime(session.startedAt) || end !== clockTime(session.endedAt ?? session.startedAt);
  const ready = changed && date && start && end && valid.date && valid.start && valid.end;

  async function save() {
    if (!date || !start || !end) return;
    const result = await updateFinishedSession(db, clock, session.id, { name: session.name, startedAt: localInstant(date, start), endedAt: localInstant(date, end) });
    setError(result.ok ? null : result.error);
  }

  return (
    <div className={styles.times}>
      <DateField label="Date" required value={date} onChange={setDate} onValidity={(ok) => setValid((v) => ({ ...v, date: ok }))} />
      <div className={styles.fields}>
        <TimeField label="Start" required value={start} onChange={setStart} onValidity={(ok) => setValid((v) => ({ ...v, start: ok }))} />
        <TimeField label="End" required value={end} onChange={setEnd} onValidity={(ok) => setValid((v) => ({ ...v, end: ok }))} />
      </div>
      {error && <p className={fieldStyles.error}>{error}</p>}
      {changed && (
        <Button variant="primary" disabled={!ready} onClick={() => void save()}>
          Save times
        </Button>
      )}
    </div>
  );
}

/**
 * A workout session on the phone: running (the exercise list or one exercise in focus; finish or discard) or finished
 * (edit or delete).
 */
export function SessionScreen() {
  const route = useRoute();
  const id = route.name === 'workout-session' || route.name === 'workout-exercise' ? route.id : '';
  const entry = route.name === 'workout-exercise' ? route.entry : null;
  const { db } = useServices();
  const data = useLiveQuery((database) => loadSession(database, id), [id]);
  const { run } = useWorkoutTimers();
  const [confirm, setConfirm] = useState<'finish' | 'discard' | 'delete' | null>(null);
  const view = data?.view;
  const runningSession = view?.session.endedAt === null;
  // The focus view is for an exercise of a running session; any other focus address shows the list.
  const stale = entry !== null && view !== undefined && (!runningSession || !view.exercises.some((e) => e.id === entry && !e.deleted));

  // The screen stays on while a running session is open (see openspec workouts, "Screen stays on during a session").
  useEffect(() => {
    if (!runningSession) return;
    void keepScreenOn(true).catch(() => {});
    return () => void keepScreenOn(false).catch(() => {});
  }, [runningSession]);

  useEffect(() => {
    if (stale) navigate({ name: 'workout-session', id }, { replace: true });
  }, [stale, id]);

  if (!data) return null;
  if (!view) {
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
  const { session } = view;
  const running = session.endedAt === null;
  const inSession = new Set(view.exercises.map((e) => e.exerciseId));
  const addable = data.exercises.filter((e) => !inSession.has(e.id));
  const states = view.exercises.map((exercise) => exerciseState(exercise, lastTime(exercise.exerciseId, data.lastRows)));
  const focused = running ? states.find((s) => s.exercise.id === entry && !s.exercise.deleted) : undefined;
  // One history entry for the focus view, whichever exercise it shows: Back from it returns to the list.
  const open = (to: string | null) => {
    if (to) navigate({ name: 'workout-exercise', id: session.id, entry: to }, { replace: entry !== null });
    else if (entry !== null) leaveScreen();
  };

  return (
    <div className={styles.screen}>
      <SessionHeader
        session={session}
        progress={sessionProgress(states.map((s) => s.progress))}
        onList={focused ? () => open(null) : undefined}
        onFinish={() => setConfirm('finish')}
        onDiscard={() => setConfirm('discard')}
        onDelete={() => setConfirm('delete')}
        onDone={toWorkouts}
      />
      {!running && <FinishedTimes key={`${session.startedAt}-${session.endedAt}`} session={session} />}

      {focused ? (
        <FocusView key={focused.exercise.id} states={states} state={focused} onOpen={open} onFinish={() => setConfirm('finish')} />
      ) : (
        <SessionList session={session} states={states} addable={addable} onOpen={open} />
      )}

      {running && run?.sessionId === session.id && <RunLogger key={run.startedAt} run={run} />}
      {running && <RestBar sessionId={session.id} />}

      {confirm === 'finish' && (
        <FinishSheet
          session={session}
          onClose={() => setConfirm(null)}
          onFinish={(addToPlan) => {
            setConfirm(null);
            clearSessionTimers(session.id);
            void finishSession(db, clock, session.id, { addToPlan }).then(() => navigate({ name: 'workout-summary', id: session.id }, { replace: true }));
          }}
        />
      )}
      {confirm === 'discard' && (
        <ConfirmDialog
          title="Discard workout"
          text={`Discard "${session.name}" and its sets? Nothing is logged.`}
          confirmLabel="Discard"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            setConfirm(null);
            clearSessionTimers(session.id);
            void discardSession(db, clock, session.id).then(toWorkouts);
          }}
        />
      )}
      {confirm === 'delete' && (
        <ConfirmDialog
          title="Delete workout"
          text={`Delete "${session.name}", its sets and its logged time?`}
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            setConfirm(null);
            clearSessionTimers(session.id);
            void deleteSession(db, clock, session.id).then(toWorkouts);
          }}
        />
      )}
    </div>
  );
}
