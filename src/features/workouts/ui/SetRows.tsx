import { Check } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import fieldStyles from '../../../core/ui/components/TextField.module.css';
import type { SessionExerciseView, SessionSet } from '../data/sessions-repository.ts';
import type { ExerciseState } from '../domain/flow.ts';
import { formatSet, toInput, type SetValues } from '../domain/sessions.ts';
import { useRowValues } from './log-row.ts';
import styles from './SessionScreen.module.css';
import { fieldsOf, setText, showValue, type FieldDef } from './set-fields.ts';
import { SetSheet } from './SetSheet.tsx';
import { SetValueSheet } from './SetValueSheet.tsx';

export interface SetRowsProps {
  state: ExerciseState<SessionExerciseView>;
  /** Called after a set was logged from a row. */
  onLogged: (values: SetValues, warmup: boolean) => void;
}

const rowName = (row: { index: number; warmup?: boolean }) => (row.warmup ? `W${row.index + 1}` : String(row.index + 1));

/**
 * An exercise's sets as rows (see openspec workouts, "Set rows"): warm-ups first, logged sets as done (tap to edit),
 * planned rows and one open row, each with last time's set beside it. Suggested values look muted until changed;
 * tapping one opens the value sheet, and the check logs the row's values as the next set.
 */
export function SetRows({ state, onLogged }: SetRowsProps) {
  const { exercise, rows } = state;
  const values = useRowValues(state, onLogged);
  const [editing, setEditing] = useState<SessionSet | null>(null);
  const [typing, setTyping] = useState<{ row: ExerciseState['current']; def: FieldDef } | null>(null);
  // A bodyweight exercise gets an added weight column once any of its sets has one.
  const withAdded =
    exercise.kind === 'bodyweight' && rows.some((r) => (r.kind === 'done' ? r.set.weightKg : r.suggestion?.weightKg || values.draftOf(r).weight));
  const fields = fieldsOf(exercise, withAdded);
  const canLog = !exercise.deleted;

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
        const name = rowName(row);
        if (row.kind === 'done') {
          const set = row.set;
          const shown = toInput(set);
          return (
            <button key={set.id} type="button" className={`${styles.row} ${styles.rowDone}`} onClick={() => setEditing(set)} aria-label={`Set ${name}: ${setText(exercise, set)}, edit`}>
              <span className={styles.rowNumber}>{name}</span>
              <span className={styles.rowLast}>{lastText}</span>
              {fields.map((def) => (
                <span key={def.field} className={styles.rowValue}>
                  {showValue(def, shown[def.field])}
                </span>
              ))}
              <span className={`${styles.check} ${styles.checkDone}`} aria-hidden="true">
                <Check />
              </span>
            </button>
          );
        }
        if (!canLog) return null;
        const value = values.valuesOf(row);
        const draft = values.draftOf(row);
        const error = values.errorOf(row);
        return (
          <div key={`row-${name}`} className={styles.rowGroup}>
            <div role="group" aria-label={`Set ${name}`} className={`${styles.row} ${row.kind === 'planned' ? styles.rowPlanned : styles.rowOpen}`}>
              <span className={styles.rowNumber}>{name}</span>
              <span className={styles.rowLast}>{lastText}</span>
              {fields.map((def) => (
                <button
                  key={def.field}
                  type="button"
                  className={`${styles.rowInput} ${draft[def.field] === undefined ? styles.suggested : ''}`}
                  aria-label={`${def.label} of set ${name}: ${showValue(def, value[def.field])}`}
                  aria-invalid={error ? true : undefined}
                  onClick={() => setTyping({ row, def })}
                >
                  {showValue(def, value[def.field])}
                </button>
              ))}
              <button type="button" className={styles.check} aria-label={`Log set ${name}`} disabled={values.saving} onClick={() => void values.log(row)}>
                <Check aria-hidden="true" />
              </button>
            </div>
            {error && <p className={`${fieldStyles.error} ${styles.rowError}`}>{error}</p>}
          </div>
        );
      })}
      {editing && <SetSheet exercise={exercise} set={editing} onClose={() => setEditing(null)} />}
      {typing && (
        <SetValueSheet
          exercise={exercise}
          def={typing.def}
          set={`set ${rowName(typing.row)}`}
          initial={values.valuesOf(typing.row)[typing.def.field]}
          onApply={(text) => values.type(typing.row, { [typing.def.field]: text })}
          onSameForAll={(text) => values.typeAll(typing.row, { [typing.def.field]: text })}
          onClose={() => setTyping(null)}
        />
      )}
    </div>
  );
}
