import { Check, ChevronRight, CircleCheck, Minus, Plus } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { itemColor } from '../../../core/ui/colors.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import fieldStyles from '../../../core/ui/components/TextField.module.css';
import type { SessionExerciseView, SessionSet } from '../data/sessions-repository.ts';
import { upNext, type ExerciseState } from '../domain/flow.ts';
import { compare } from '../domain/history.ts';
import { formatReps, formatTarget } from '../domain/plans.ts';
import { formatSetDuration, MAX_ADDED_KG, type SetValues } from '../domain/sessions.ts';
import { KIND_COLORS, restSecondsOf } from '../domain/workouts.ts';
import { afterLogged } from './after-set.ts';
import { KIND_OPTIONS } from './ExerciseSheet.tsx';
import styles from './FocusView.module.css';
import { useRowValues } from './log-row.ts';
import { fieldsOf, setText, showValue, summaryOf, type FieldDef } from './set-fields.ts';
import { SetSheet } from './SetSheet.tsx';
import { SetValueSheet } from './SetValueSheet.tsx';
import { TimedRunner } from './TimedRunner.tsx';

const number = (text: string) => Number(text.replace(',', '.').replace('−', '-')) || 0;

/** A set in a cell of the strip: "8 × 62.5", "11", "11 +10". */
function cellText(exercise: SessionExerciseView, set: SetValues): string {
  const added = set.weightKg ? ` ${set.weightKg > 0 ? '+' : '−'}${Math.abs(set.weightKg)}` : '';
  if (exercise.kind === 'strength') return `${set.reps ?? 0} × ${set.weightKg ?? 0}`;
  if (exercise.kind === 'bodyweight') return `${set.reps ?? 0}${added}`;
  return setText(exercise, set);
}

interface StepperProps {
  def: FieldDef;
  value: string;
  muted: boolean;
  big?: boolean;
  onStep: (direction: -1 | 1) => void;
  onType: () => void;
}

/** A large value with minus and plus; tapping the value opens the value sheet. */
function Stepper({ def, value, muted, big, onStep, onType }: StepperProps) {
  return (
    <div className={`${styles.stepper} ${big ? styles.big : ''}`}>
      <button type="button" className={styles.stepButton} aria-label={`Less ${def.label.toLowerCase()}`} onClick={() => onStep(-1)}>
        <Minus aria-hidden="true" />
      </button>
      <button type="button" className={styles.value} aria-label={`${def.label}: ${showValue(def, value)}`} onClick={onType}>
        <span className={`${styles.number} ${muted ? styles.muted : ''}`}>{showValue(def, value)}</span>
        <span className={styles.unit}>{def.type === 'added' ? 'added kg' : def.unit}</span>
      </button>
      <button type="button" className={styles.stepButton} aria-label={`More ${def.label.toLowerCase()}`} onClick={() => onStep(1)}>
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}

export interface FocusViewProps {
  states: ExerciseState<SessionExerciseView>[];
  state: ExerciseState<SessionExerciseView>;
  /** Opens another exercise, or the list with null. */
  onOpen: (id: string | null) => void;
  onFinish: () => void;
}

/** One exercise of the running session, large (see openspec workouts, "Focus view" and "Exercise done card"). */
export function FocusView({ states, state, onOpen, onFinish }: FocusViewProps) {
  const { exercise, current, progress, rows, hint, last } = state;
  const target = exercise.plan?.target ?? null;
  /** "One more set" after the planned ones. */
  const [more, setMore] = useState(false);
  const [typing, setTyping] = useState<FieldDef | null>(null);
  const [editing, setEditing] = useState<SessionSet | null>(null);
  /** "Add weight or assistance" was tapped. */
  const [adding, setAdding] = useState(false);
  const values = useRowValues(state, (set, warmup) => {
    setMore(false);
    const goTo = afterLogged(states, exercise, set, warmup, true);
    if (goTo) onOpen(goTo);
  });
  const value = values.valuesOf(current);
  const draft = values.draftOf(current);
  const done = progress.done && !more;
  const bodyweight = exercise.kind === 'bodyweight';
  const withAdded = bodyweight && (value.weight !== '' || adding);
  const fields = fieldsOf(exercise, true);
  const def = (field: FieldDef['field']) => fields.find((f) => f.field === field)!;
  const error = values.errorOf(current);
  const setName = current.warmup ? `warm-up ${current.index + 1}` : `set ${current.index + 1}`;
  const failure = target?.toFailure === true && !current.warmup && current.index === target.sets - 1;
  const next = upNext(states, exercise.id);
  const allDone = states.every((s) => s.progress.done);
  const comparison = compare(exercise.kind, exercise.sets, last?.sets ?? []);
  const at = states.indexOf(state);

  /** One step on a value, kept in its range; the first step from an empty value counts from 0. */
  function step(field: 'weight' | 'reps', delta: number) {
    const min = field === 'reps' ? 1 : bodyweight ? -MAX_ADDED_KG : 0;
    const result = Math.min(field === 'weight' && bodyweight ? MAX_ADDED_KG : Infinity, Math.max(min, number(value[field]) + delta));
    values.type(current, { [field]: String(Math.round(result * 1000) / 1000) });
  }
  const stepper = (field: 'weight' | 'reps', size: number, big = false) => (
    <Stepper def={def(field)} value={value[field]} muted={draft[field] === undefined} big={big} onStep={(d) => step(field, d * size)} onType={() => setTyping(def(field))} />
  );

  // Six quick reps around the suggestion.
  const base = current.suggestion?.reps ?? target?.repMin ?? 8;
  const quick = Array.from({ length: 6 }, (_, i) => Math.max(1, base - 3) + i);

  const cells = rows.filter((r) => r.kind !== 'open' || (r === current && !done));

  return (
    <div className={styles.focus} style={{ '--kind': itemColor(KIND_COLORS[exercise.kind]) } as CSSProperties}>
      <div className={styles.segments} role="img" aria-label={`Exercise ${at + 1} of ${states.length}`}>
        {states.map((s) => (
          <span key={s.exercise.id} data-done={s.progress.done || undefined} data-current={s === state || undefined} />
        ))}
      </div>
      <header>
        <p className={styles.kind}>
          <span className={styles.dot} aria-hidden="true" />
          {KIND_OPTIONS.find((o) => o.value === exercise.kind)?.label} · Exercise {at + 1} of {states.length}
        </p>
        <h2 className={styles.name}>{exercise.name}</h2>
        {target && (
          <p className={styles.targetLine}>
            Target {formatTarget(target)} · rest {formatSetDuration(restSecondsOf(exercise))}
          </p>
        )}
      </header>
      {hint && !done && <p className={styles.hint}>{hint}</p>}

      <div className={styles.strip}>
        {cells.map((row) => {
          const label = row.warmup ? `W${row.index + 1}` : `Set ${row.index + 1}`;
          if (row.kind === 'done') {
            return (
              <button key={row.set.id} type="button" className={`${styles.cell} ${styles.cellDone}`} aria-label={`${label}: ${setText(exercise, row.set)}, edit`} onClick={() => setEditing(row.set)}>
                <span>{label}</span>
                <strong>{cellText(exercise, row.set)}</strong>
              </button>
            );
          }
          const isCurrent = !done && row.index === current.index && row.warmup === current.warmup;
          const last = target?.toFailure && !row.warmup && row.index === target.sets - 1;
          return (
            <div key={label} className={`${styles.cell} ${isCurrent ? styles.cellCurrent : ''}`}>
              <span>{label}</span>
              <strong>{isCurrent ? 'now' : last ? 'to failure' : target && !row.warmup ? formatReps(target) : '–'}</strong>
            </div>
          );
        })}
      </div>

      {done ? (
        <section className={styles.doneCard} aria-label="Exercise done">
          <CircleCheck aria-hidden="true" />
          <h3>{exercise.name} done</h3>
          <p>{summaryOf(state)}</p>
          {comparison && <p className={styles.comparison}>{comparison === 'same' ? 'Same as last time' : `${comparison} on last time`}</p>}
          <div className={styles.doneActions}>
            {next ? (
              <Button variant="primary" className={styles.large} onClick={() => onOpen(next.exercise.id)}>
                Next in plan: {next.exercise.name}
              </Button>
            ) : (
              allDone && (
                <Button variant="primary" className={styles.large} onClick={onFinish}>
                  Finish
                </Button>
              )
            )}
            <Button className={styles.large} onClick={() => onOpen(null)}>
              Choose another
            </Button>
            <Button variant="ghost" className={styles.large} onClick={() => setMore(true)}>
              One more set
            </Button>
          </div>
        </section>
      ) : (
        <>
          {exercise.kind === 'strength' && (
            <>
              {stepper('weight', 2.5)}
              {stepper('reps', 1)}
            </>
          )}
          {bodyweight && (
            <>
              {stepper('reps', 1, true)}
              <div className={styles.quick} role="group" aria-label="Quick reps">
                {quick.map((n) => (
                  <button key={n} type="button" aria-pressed={value.reps === String(n)} onClick={() => values.type(current, { reps: String(n) })}>
                    {n}
                  </button>
                ))}
              </div>
              {failure && <p className={styles.failure}>To failure</p>}
              {withAdded ? (
                stepper('weight', 2.5)
              ) : (
                <Button
                  variant="ghost"
                  className={styles.addWeight}
                  onClick={() => {
                    setAdding(true);
                    values.type(current, { weight: '0' });
                  }}
                >
                  Add weight or assistance
                </Button>
              )}
            </>
          )}
          {exercise.kind === 'timed' && <TimedRunner exercise={exercise} />}
          {(exercise.kind === 'timed' || exercise.kind === 'endurance') && (
            <div className={styles.pair}>
              {fields.map((f) => (
                <button key={f.field} type="button" className={styles.tapValue} onClick={() => setTyping(f)}>
                  <span className={`${styles.number} ${draft[f.field] === undefined ? styles.muted : ''}`}>{showValue(f, value[f.field])}</span>
                  <span className={styles.unit}>{f.unit || f.label}</span>
                </button>
              ))}
            </div>
          )}
          {failure && exercise.kind === 'strength' && <p className={styles.failure}>To failure</p>}
          {error && <p className={fieldStyles.error}>{error}</p>}
          <Button variant="primary" icon={<Check />} className={styles.doneButton} disabled={values.saving} onClick={() => void values.log(current)}>
            Done · {setName}
          </Button>
        </>
      )}

      {next && !done && (
        <button type="button" className={styles.upNext} onClick={() => onOpen(next.exercise.id)}>
          <span>
            <span className={styles.upNextLabel}>Up next</span>
            {next.exercise.name}
          </span>
          <ChevronRight aria-hidden="true" />
        </button>
      )}

      {typing && (
        <SetValueSheet
          exercise={exercise}
          def={typing}
          set={setName}
          initial={value[typing.field]}
          onApply={(text) => values.type(current, { [typing.field]: text })}
          onSameForAll={(text) => values.typeAll(current, { [typing.field]: text })}
          onClose={() => setTyping(null)}
        />
      )}
      {editing && <SetSheet exercise={exercise} set={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
