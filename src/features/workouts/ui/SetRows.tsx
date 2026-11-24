import { Check } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { useServices } from '../../../app/services.ts';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { TextField } from '../../../core/ui/components/TextField.tsx';
import fieldStyles from '../../../core/ui/components/TextField.module.css';
import type { ExerciseKind } from '../../../core/db/schema.ts';
import { deleteSet, logSet, updateSet, type SessionExerciseView, type SessionSet } from '../data/sessions-repository.ts';
import { formatSet, pace, setRows, toInput, type LastTime, type SetInput, type SetValues } from '../domain/sessions.ts';
import styles from './SessionScreen.module.css';

const clock = () => new Date();

type Field = keyof SetInput;

/** The record without the entry for `key`. */
function without<T>(record: Record<number, T>, key: number): Record<number, T> {
  const copy = { ...record };
  delete copy[key];
  return copy;
}

/** The value fields of a set for an exercise type, with their column titles and keyboards. */
const FIELDS: Record<ExerciseKind, { field: Field; title: string; inputMode: 'numeric' | 'decimal' }[]> = {
  strength: [
    { field: 'weight', title: 'kg', inputMode: 'decimal' },
    { field: 'reps', title: 'Reps', inputMode: 'numeric' },
  ],
  bodyweight: [{ field: 'reps', title: 'Reps', inputMode: 'numeric' }],
  endurance: [
    { field: 'distance', title: 'Dist.', inputMode: 'decimal' },
    { field: 'duration', title: 'Time', inputMode: 'numeric' },
  ],
  timed: [{ field: 'duration', title: 'Time', inputMode: 'numeric' }],
};

/** One set as text, with the pace for endurance. */
export function setText(exercise: SessionExerciseView, set: SetValues): string {
  const text = formatSet(exercise.kind, set, exercise.distanceUnit);
  if (exercise.kind !== 'endurance' || !set.distance || !set.durationSeconds) return text;
  return `${text} · ${pace(set.distance, set.durationSeconds, exercise.distanceUnit ?? 'km')}`;
}

/** The labelled inputs of one set (the edit sheet). */
function SetFields({ exercise, value, onChange }: { exercise: SessionExerciseView; value: SetInput; onChange: (value: SetInput) => void }) {
  const unit = exercise.distanceUnit ?? 'km';
  const label = (field: Field) =>
    ({ reps: 'Reps', weight: 'Weight (kg)', distance: `Distance (${unit})`, duration: exercise.kind === 'timed' ? 'Time (seconds or m:ss)' : 'Time (m:ss)' })[field];
  return (
    <>
      {FIELDS[exercise.kind].map(({ field, inputMode }) => (
        <TextField key={field} label={label(field)} inputMode={inputMode} value={value[field]} onChange={(e) => onChange({ ...value, [field]: e.target.value })} />
      ))}
    </>
  );
}

/** Edits or deletes one logged set. */
function SetSheet({ exercise, set, onClose }: { exercise: SessionExerciseView; set: SessionSet; onClose: () => void }) {
  const { db } = useServices();
  const [value, setValue] = useState<SetInput>(() => toInput(set));
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const result = await updateSet(db, clock, set.id, value);
    if (!result.ok) return setError(result.error);
    onClose();
  }

  return (
    <Sheet title={`Set of ${exercise.name}`} onClose={onClose} onSave={() => void save()} onDelete={() => void deleteSet(db, clock, set.id).then(onClose)}>
      <SetFields
        exercise={exercise}
        value={value}
        onChange={(v) => {
          setValue(v);
          setError(null);
        }}
      />
      {error && <p className={fieldStyles.error}>{error}</p>}
    </Sheet>
  );
}

export interface SetRowsProps {
  exercise: SessionExerciseView;
  last: LastTime | null;
  /** Called after a set was logged from a row. */
  onLogged?: () => void;
}

/**
 * An exercise's sets as rows (see openspec workouts, "Set rows"): logged sets as done (tap to edit), last time's
 * further sets as planned rows and one open row, each with last time's set beside it. Suggested values look muted
 * until changed; the check logs the row's values as the next set.
 */
export function SetRows({ exercise, last, onLogged }: SetRowsProps) {
  const { db } = useServices();
  /** Typed values per row index; a field missing here still shows the suggestion. */
  const [edits, setEdits] = useState<Record<number, Partial<SetInput>>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [editing, setEditing] = useState<SessionSet | null>(null);
  const rows = setRows(last?.sets ?? [], exercise.sets);
  const fields = FIELDS[exercise.kind];
  const canLog = !exercise.deleted;

  async function log(index: number, value: SetInput) {
    const result = await logSet(db, clock, exercise.id, value);
    if (!result.ok) return setErrors((e) => ({ ...e, [index]: result.error }));
    setEdits((all) => without(all, index));
    setErrors((all) => without(all, index));
    onLogged?.();
  }

  return (
    <div className={styles.rows} style={{ '--fields': fields.length } as CSSProperties} role="group" aria-label={`Sets of ${exercise.name}`}>
      <div className={`${styles.row} ${styles.rowHead}`} aria-hidden="true">
        <span>Set</span>
        <span>Last</span>
        {fields.map(({ field, title }) => (
          <span key={field}>{title}</span>
        ))}
        <span />
      </div>
      {rows.map((row) => {
        const lastText = row.last ? formatSet(exercise.kind, row.last, exercise.distanceUnit) : '–';
        if (row.kind === 'done') {
          const set = row.set as SessionSet;
          const shown = toInput(set);
          return (
            <button key={set.id} type="button" className={`${styles.row} ${styles.rowDone}`} onClick={() => setEditing(set)} aria-label={`Set ${row.index + 1}: ${setText(exercise, set)}, edit`}>
              <span className={styles.rowNumber}>{row.index + 1}</span>
              <span className={styles.rowLast}>{lastText}</span>
              {fields.map(({ field }) => (
                <span key={field} className={styles.rowValue}>
                  {shown[field]}
                </span>
              ))}
              <span className={`${styles.check} ${styles.checkDone}`} aria-hidden="true">
                <Check />
              </span>
            </button>
          );
        }
        if (!canLog) return null;
        const suggested = toInput(row.suggestion);
        const edit = edits[row.index] ?? {};
        const value: SetInput = { ...suggested, ...edit };
        return (
          <div key={`row-${row.index}`} className={styles.rowGroup}>
            <form
              aria-label={`Set ${row.index + 1}`}
              className={`${styles.row} ${row.kind === 'planned' ? styles.rowPlanned : styles.rowOpen}`}
              onSubmit={(event) => {
                event.preventDefault();
                void log(row.index, value);
              }}
            >
              <span className={styles.rowNumber}>{row.index + 1}</span>
              <span className={styles.rowLast}>{lastText}</span>
              {fields.map(({ field, title, inputMode }) => (
                <input
                  key={field}
                  className={`${styles.rowInput} ${edit[field] === undefined ? styles.suggested : ''}`}
                  aria-label={`${title} of set ${row.index + 1}`}
                  aria-invalid={errors[row.index] ? true : undefined}
                  inputMode={inputMode}
                  enterKeyHint="done"
                  value={value[field]}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    setEdits((all) => ({ ...all, [row.index]: { ...all[row.index], [field]: e.target.value } }));
                    setErrors((all) => without(all, row.index));
                  }}
                />
              ))}
              <button type="submit" className={styles.check} aria-label={`Log set ${row.index + 1}`}>
                <Check aria-hidden="true" />
              </button>
            </form>
            {errors[row.index] && <p className={`${fieldStyles.error} ${styles.rowError}`}>{errors[row.index]}</p>}
          </div>
        );
      })}
      {editing && <SetSheet exercise={exercise} set={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
