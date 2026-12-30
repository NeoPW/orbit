import { ArrowDown, ArrowUp, Check, EllipsisVertical, Replace, X } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { useServices } from '../../../app/services.ts';
import { localToday } from '../../../core/dates/deadline.ts';
import { useFormatDate } from '../../../core/dates/useFormatDate.ts';
import { midSentence } from '../../../core/dates/friendly.ts';
import { itemColor } from '../../../core/ui/colors.ts';
import { IconButton } from '../../../core/ui/components/Button.tsx';
import { ConfirmDialog } from '../../../core/ui/components/ConfirmDialog.tsx';
import { Menu } from '../../../core/ui/components/Menu.tsx';
import { Select } from '../../../core/ui/components/Select.tsx';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { Tile } from '../../../core/ui/components/Tile.tsx';
import type { Exercise } from '../data/exercises-repository.ts';
import { moveSessionExercise, removeSessionExercise, replaceSessionExercise, type SessionExerciseView } from '../data/sessions-repository.ts';
import type { ExerciseState } from '../domain/flow.ts';
import type { SetValues } from '../domain/sessions.ts';
import { KIND_COLORS } from '../domain/workouts.ts';
import styles from './SessionScreen.module.css';
import { progressText, summaryOf } from './set-fields.ts';
import { SetRows } from './SetRows.tsx';
import { TimedRunner } from './TimedRunner.tsx';
import { clearExerciseTimers } from './workout-timers.ts';

const clock = () => new Date();

export interface ExerciseCardProps {
  state: ExerciseState<SessionExerciseView>;
  first: boolean;
  lastInList: boolean;
  /** Exercises that can take this one's place. */
  others: Exercise[];
  /** The session runs (a finished one has no timers and no focus view). */
  running: boolean;
  /** Shown with its sets, not only its summary. */
  expanded: boolean;
  /** The one to start with. */
  highlighted: boolean;
  /** Opens the focus view. */
  onOpen: () => void;
  onLogged: (values: SetValues, warmup: boolean) => void;
}

/** One exercise in the session's list: its name and progress (tap to focus), its sets when expanded, and its menu. */
export function ExerciseCard({ state, first, lastInList, others, running, expanded, highlighted, onOpen, onLogged }: ExerciseCardProps) {
  const { exercise, progress, last } = state;
  const { db } = useServices();
  const [replacing, setReplacing] = useState(false);
  const [replacement, setReplacement] = useState('');
  const [removing, setRemoving] = useState(false);
  const formatDate = useFormatDate();
  const remove = () => {
    clearExerciseTimers(exercise.sessionId, exercise.id, exercise.exerciseId);
    void removeSessionExercise(db, clock, exercise.id);
  };
  const canReplace = exercise.sets.length === 0 && others.length > 0;
  const summary = summaryOf(state);
  const heading: ReactNode = (
    <>
      {progress.done && <Check className={styles.doneCheck} role="img" aria-label="Done" />}
      <span className={styles.cardText}>
        <span className={styles.cardTitle}>{exercise.name}</span>
        {summary && !(expanded && !running) && <span className={styles.last}>{summary}</span>}
      </span>
      <span className={styles.progress}>{progressText(state)}</span>
    </>
  );

  return (
    <Tile aria-label={exercise.name} color={itemColor(KIND_COLORS[exercise.kind]) ?? undefined}>
      <div
        className={`${styles.card} ${highlighted ? styles.highlighted : ''} ${progress.done ? styles.done : ''}`}
        style={{ '--kind': itemColor(KIND_COLORS[exercise.kind]) } as CSSProperties}
      >
        <header className={styles.cardHeader}>
          {running && !exercise.deleted ? (
            <button type="button" className={styles.cardOpen} onClick={onOpen}>
              {heading}
            </button>
          ) : (
            <h2 className={styles.cardOpen}>{heading}</h2>
          )}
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
        {expanded && (
          <>
            {last && <p className={styles.last}>Last time {midSentence(formatDate(localToday(new Date(last.startedAt))))}</p>}
            {exercise.kind === 'timed' && !exercise.deleted && running && <TimedRunner exercise={exercise} />}
            <SetRows state={state} onLogged={onLogged} />
          </>
        )}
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
            guard={false}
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
