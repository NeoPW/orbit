import { ArrowDown, ArrowUp, Dumbbell, Plus, EllipsisVertical, Replace, X } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';
import { useServices } from '../../../app/services.ts';
import { localToday } from '../../../core/dates/deadline.ts';
import { formatDate } from '../../../core/dates/format.ts';
import type { Db } from '../../../core/db/drizzle.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { navigate, useRoute } from '../../../core/routing/useRoute.ts';
import { Button, IconButton } from '../../../core/ui/components/Button.tsx';
import { ConfirmDialog } from '../../../core/ui/components/ConfirmDialog.tsx';
import { DateField } from '../../../core/ui/components/DateField.tsx';
import { EmptyState } from '../../../core/ui/components/EmptyState.tsx';
import { Menu } from '../../../core/ui/components/Menu.tsx';
import { Select } from '../../../core/ui/components/Select.tsx';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import fieldStyles from '../../../core/ui/components/TextField.module.css';
import { TimeField } from '../../../core/ui/components/TimeField.tsx';
import { Tile } from '../../../core/ui/components/Tile.tsx';
import { listExercises, type Exercise } from '../data/exercises-repository.ts';
import {
  addSessionExercise,
  deleteSession,
  discardSession,
  finishSession,
  getSession,
  loadLastTimeRows,
  moveSessionExercise,
  removeSessionExercise,
  replaceSessionExercise,
  updateFinishedSession,
  type SessionExerciseView,
  type WorkoutSession,
} from '../data/sessions-repository.ts';
import { clockTime, lastTime, localInstant, type LastTime } from '../domain/sessions.ts';
import { itemColor } from '../../../core/ui/colors.ts';
import { KIND_COLORS, restSecondsOf } from '../domain/workouts.ts';
import { AddExerciseSheet } from './AddExerciseSheet.tsx';
import { SessionHeader } from './SessionHeader.tsx';
import { SetRows } from './SetRows.tsx';
import { clearExerciseTimers, clearSessionTimers, setRest } from './workout-timers.ts';
import { setLoggedFeedback } from './feedback.ts';
import { keepScreenOn } from '../../../platform/notify.ts';
import { RestBar } from './RestBar.tsx';
import { TimedRunner } from './TimedRunner.tsx';
import { startRest } from '../domain/timers.ts';
import styles from './SessionScreen.module.css';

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

/** After a set was checked off: a short tap, and the rest countdown for exercises that are not timed. */
function afterSet(exercise: SessionExerciseView) {
  setLoggedFeedback();
  if (exercise.kind !== 'timed') setRest(startRest(exercise.sessionId, exercise.exerciseId, restSecondsOf(exercise), Date.now()));
}

interface CardProps {
  exercise: SessionExerciseView;
  last: LastTime | null;
  first: boolean;
  lastInList: boolean;
  /** Exercises that can take this one's place (or be added). */
  others: Exercise[];
  /** The session runs (a finished one has no timers). */
  running: boolean;
}

function ExerciseCard({ exercise, last, first, lastInList, others, running }: CardProps) {
  const { db } = useServices();
  const [replacing, setReplacing] = useState(false);
  const [replacement, setReplacement] = useState('');
  const [removing, setRemoving] = useState(false);
  const remove = () => {
    clearExerciseTimers(exercise.sessionId, exercise.id, exercise.exerciseId);
    void removeSessionExercise(db, clock, exercise.id);
  };
  const canReplace = exercise.sets.length === 0 && others.length > 0;

  return (
    <Tile aria-label={exercise.name} color={itemColor(KIND_COLORS[exercise.kind]) ?? undefined}>
      <div className={styles.card} style={{ '--kind': itemColor(KIND_COLORS[exercise.kind]) } as CSSProperties}>
        <header className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>{exercise.name}</h2>
          <Menu
            label={`Change ${exercise.name}`}
            trigger={(props) => <IconButton label={`Change ${exercise.name}`} tooltip="none" icon={<EllipsisVertical />} className={styles.touch} {...props} />}
            items={[
              { label: 'Move up', icon: <ArrowUp />, disabled: first, onSelect: () => void moveSessionExercise(db, clock, exercise.id, -1) },
              { label: 'Move down', icon: <ArrowDown />, disabled: lastInList, onSelect: () => void moveSessionExercise(db, clock, exercise.id, 1) },
              ...(canReplace ? [{ label: 'Replace', icon: <Replace />, onSelect: () => setReplacing(true) }] : []),
              { label: 'Remove', icon: <X />, danger: true, onSelect: () => (exercise.sets.length > 0 ? setRemoving(true) : remove()) },
            ]}
          />
        </header>
        {last && <p className={styles.last}>Last time {formatDate(localToday(new Date(last.startedAt)))}</p>}
        {exercise.kind === 'timed' && !exercise.deleted && running && <TimedRunner exercise={exercise} />}
        <SetRows exercise={exercise} last={last} onLogged={() => afterSet(exercise)} />
        {replacing && (
          <Sheet
            title={`Replace ${exercise.name}`}
            onClose={() => setReplacing(false)}
            onSave={() => {
              if (!replacement) return;
              void replaceSessionExercise(db, clock, exercise.id, replacement).then(() => setReplacing(false));
            }}
            saveLabel="Replace"
            saveDisabled={!replacement}
          >
            <Select label="Exercise" value={replacement} onChange={setReplacement} options={[{ value: '', label: 'Choose…' }, ...others.map((e) => ({ value: e.id, label: e.name }))]} />
          </Sheet>
        )}
        {removing && (
          <ConfirmDialog
            title="Remove exercise"
            text={`Remove ${exercise.name} and its ${exercise.sets.length === 1 ? 'set' : `${exercise.sets.length} sets`} from this session?`}
            confirmLabel="Remove"
            danger
            onCancel={() => setRemoving(false)}
            onConfirm={() => {
              setRemoving(false);
              remove();
            }}
          />
        )}
      </div>
    </Tile>
  );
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
      <DateField label="Date" value={date} onChange={setDate} onValidity={(ok) => setValid((v) => ({ ...v, date: ok }))} />
      <div className={styles.fields}>
        <TimeField label="Start" value={start} onChange={setStart} onValidity={(ok) => setValid((v) => ({ ...v, start: ok }))} />
        <TimeField label="End" value={end} onChange={setEnd} onValidity={(ok) => setValid((v) => ({ ...v, end: ok }))} />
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

/** A workout session on the phone: running (log sets, finish or discard) or finished (edit or delete). */
export function SessionScreen() {
  const route = useRoute();
  const id = route.name === 'workout-session' ? route.id : '';
  const { db } = useServices();
  const data = useLiveQuery((database) => loadSession(database, id), [id]);
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState<'finish' | 'discard' | 'delete' | null>(null);
  const runningSession = data?.view?.session.endedAt === null;

  // The screen stays on while a running session is open (see openspec workouts, "Screen stays on during a session").
  useEffect(() => {
    if (!runningSession) return;
    void keepScreenOn(true).catch(() => {});
    return () => void keepScreenOn(false).catch(() => {});
  }, [runningSession]);

  if (!data) return null;
  const { view } = data;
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

  return (
    <div className={styles.screen}>
      <SessionHeader
        session={session}
        onFinish={() => setConfirm('finish')}
        onDiscard={() => setConfirm('discard')}
        onDelete={() => setConfirm('delete')}
        onDone={toWorkouts}
      />
      {!running && <FinishedTimes key={`${session.startedAt}-${session.endedAt}`} session={session} />}

      {view.exercises.map((exercise, index) => (
        <ExerciseCard
          key={exercise.id}
          exercise={exercise}
          last={lastTime(exercise.exerciseId, data.lastRows)}
          first={index === 0}
          lastInList={index === view.exercises.length - 1}
          others={addable}
          running={running}
        />
      ))}

      <Button icon={<Plus />} onClick={() => setAdding(true)} className={styles.addExercise}>
        Add exercise
      </Button>
      {adding && (
        <AddExerciseSheet exercises={addable} onAdd={(exerciseId) => void addSessionExercise(db, clock, session.id, exerciseId)} onClose={() => setAdding(false)} />
      )}

      {running && <RestBar sessionId={session.id} />}

      {confirm === 'finish' && (
        <ConfirmDialog
          title="Finish workout"
          text={`Finish "${session.name}"? Its time is logged as work.`}
          confirmLabel="Finish"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            setConfirm(null);
            clearSessionTimers(session.id);
            void finishSession(db, clock, session.id).then(toWorkouts);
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
