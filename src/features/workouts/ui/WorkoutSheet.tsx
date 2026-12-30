import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import type { PlanEntry } from '../../../core/db/schema.ts';
import { Button, IconButton } from '../../../core/ui/components/Button.tsx';
import { ConfirmDialog } from '../../../core/ui/components/ConfirmDialog.tsx';
import fieldStyles from '../../../core/ui/components/TextField.module.css';
import { Select } from '../../../core/ui/components/Select.tsx';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { Switch } from '../../../core/ui/components/Switch.tsx';
import { TextField } from '../../../core/ui/components/TextField.tsx';
import { WeekdayPicker } from '../../../core/ui/components/WeekdayPicker.tsx';
import { listExercises } from '../data/exercises-repository.ts';
import { createWorkout, deleteWorkout, loadLinkOptions, updateWorkout, type WorkoutView } from '../data/workouts-repository.ts';
import { formatTarget, NEW_TARGET, parseTarget, takesTarget, targetToInput, type TargetErrors, type TargetInput } from '../domain/plans.ts';
import { addableExercises, moveDown, moveUp, remove, type WorkoutErrors } from '../domain/workouts.ts';
import { TargetEditor } from './TargetEditor.tsx';
import styles from './WorkoutSheet.module.css';

const clock = () => new Date();

/** The record without the key. */
function without<T>(record: Record<string, T>, key: string): Record<string, T> {
  return Object.fromEntries(Object.entries(record).filter(([k]) => k !== key));
}

export interface WorkoutSheetProps {
  /** The workout to edit; a new workout without it. */
  workout?: WorkoutView;
  onClose: () => void;
}

export function WorkoutSheet({ workout, onClose }: WorkoutSheetProps) {
  const { db } = useServices();
  const [name, setName] = useState(workout?.name ?? '');
  const [exerciseIds, setExerciseIds] = useState<string[]>(workout?.exercises.map((e) => e.id) ?? []);
  const [project, setProject] = useState(workout?.projectId ?? '');
  const [goal, setGoal] = useState(workout?.goalId ?? '');
  const [habit, setHabit] = useState(workout?.habitId ?? '');
  const [targets, setTargets] = useState<Record<string, TargetInput>>(() =>
    Object.fromEntries(Object.entries(workout?.plan ?? {}).flatMap(([id, entry]) => (entry.target ? [[id, targetToInput(entry.target)]] : []))),
  );
  const [supersets, setSupersets] = useState<Set<string>>(() => new Set(Object.entries(workout?.plan ?? {}).flatMap(([id, entry]) => (entry.supersetNext ? [id] : []))));
  const [days, setDays] = useState<number[]>(workout?.days ?? []);
  /** The exercise whose target is being edited. */
  const [open, setOpen] = useState<string | null>(null);
  const [targetErrors, setTargetErrors] = useState<Record<string, TargetErrors>>({});
  const [errors, setErrors] = useState<WorkoutErrors>({});
  const [confirming, setConfirming] = useState(false);
  const exercises = useLiveQuery((database) => listExercises(database), []);
  const links = useLiveQuery(
    (database) => loadLinkOptions(database, { projectId: workout?.projectId ?? null, goalId: workout?.goalId ?? null, habitId: workout?.habitId ?? null }),
    [workout?.id],
  );
  const byId = new Map((exercises ?? []).map((e) => [e.id, e]));
  const addable = addableExercises(exercises ?? [], exerciseIds);

  // Reordering, removing and adding a target are buttons the sheet cannot see.
  const rearranged =
    exerciseIds.join() !== (workout?.exercises.map((e) => e.id) ?? []).join() ||
    Object.keys(targets).sort().join() !==
      Object.entries(workout?.plan ?? {})
        .flatMap(([id, entry]) => (entry.target ? [id] : []))
        .sort()
        .join();

  function setTarget(id: string, value: TargetInput | null) {
    setTargets((current) => (value ? { ...without(current, id), [id]: value } : without(current, id)));
    setTargetErrors((current) => without(current, id));
  }

  /** The plan of the form, or null after showing the errors of its targets. */
  function readPlan(): Record<string, PlanEntry> | null {
    const plan: Record<string, PlanEntry> = {};
    const failed: Record<string, TargetErrors> = {};
    for (const id of exerciseIds) {
      const kind = byId.get(id)?.kind;
      const input = kind && takesTarget(kind) ? targets[id] : undefined;
      const parsed = kind && input ? parseTarget(kind, input) : null;
      if (parsed && !parsed.ok) failed[id] = parsed.errors;
      plan[id] = { target: parsed?.ok ? parsed.target : null, supersetNext: supersets.has(id) };
    }
    const first = Object.keys(failed)[0];
    if (first === undefined) return plan;
    setTargetErrors(failed);
    setOpen(first);
    return null;
  }

  async function save() {
    const plan = readPlan();
    if (!plan) return;
    const input = { name, exerciseIds, plan, days, projectId: project || null, goalId: goal || null, habitId: habit || null };
    const result = workout ? await updateWorkout(db, clock, workout.id, input) : await createWorkout(db, clock, input);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    onClose();
  }

  return (
    <>
      <Sheet title={workout ? 'Edit workout' : 'New workout'} onClose={onClose} onSave={() => void save()} onDelete={workout ? () => setConfirming(true) : undefined} dirty={rearranged}>
        <TextField
          label="Name"
          value={name}
          error={errors.name}
          onChange={(event) => {
            setName(event.target.value);
            setErrors((e) => ({ ...e, name: undefined }));
          }}
        />
        <div>
          <ul className={styles.list} aria-label="Exercises">
            {exerciseIds.map((id, index) => {
              const kind = byId.get(id)?.kind;
              const input = targets[id];
              const parsed = kind && input ? parseTarget(kind, input) : null;
              const last = index === exerciseIds.length - 1;
              const linked = !last && supersets.has(id);
              const linkedFrom = index > 0 && supersets.has(exerciseIds[index - 1]!);
              return (
                <li key={id} className={styles.item} data-superset={linked || linkedFrom || undefined}>
                  <div className={styles.row}>
                    <span className={styles.name}>{byId.get(id)?.name ?? '…'}</span>
                    <IconButton label="Move up" icon={<ArrowUp />} className={styles.button} disabled={index === 0} onClick={() => setExerciseIds((l) => moveUp(l, index))} />
                    <IconButton label="Move down" icon={<ArrowDown />} className={styles.button} disabled={last} onClick={() => setExerciseIds((l) => moveDown(l, index))} />
                    <IconButton label="Remove" icon={<X />} className={styles.button} onClick={() => setExerciseIds((l) => remove(l, index))} />
                  </div>
                  {kind &&
                    takesTarget(kind) &&
                    (input && open === id ? (
                      <TargetEditor
                        kind={kind}
                        value={input}
                        errors={targetErrors[id] ?? {}}
                        onChange={(value) => setTarget(id, value)}
                        onRemove={() => setTarget(id, null)}
                      />
                    ) : (
                      <Button
                        variant="ghost"
                        className={styles.summary}
                        onClick={() => {
                          if (!input) setTarget(id, NEW_TARGET);
                          setOpen(id);
                        }}
                      >
                        {!input ? 'Add target' : parsed?.ok ? formatTarget(parsed.target) : 'Edit target'}
                      </Button>
                    ))}
                  {!last && (
                    <Switch
                      label="Superset with next"
                      checked={linked}
                      onChange={(on) =>
                        setSupersets((current) => {
                          const next = new Set(current);
                          if (on) next.add(id);
                          else next.delete(id);
                          return next;
                        })
                      }
                    />
                  )}
                </li>
              );
            })}
          </ul>
          {errors.exercises && <p className={fieldStyles.error}>{errors.exercises}</p>}
        </div>
        <Select
          label="Add exercise"
          value=""
          onChange={(id) => {
            if (id === '') return;
            setExerciseIds((l) => [...l, id]);
            setErrors((e) => ({ ...e, exercises: undefined }));
          }}
          options={[{ value: '', label: addable.length === 0 ? 'No more exercises' : 'Choose…' }, ...addable.map((e) => ({ value: e.id, label: e.name }))]}
        />
        <div className={styles.labelled}>
          <span>Training days</span>
          <WeekdayPicker value={days} onChange={setDays} />
        </div>
        <Select label="Project" value={project} onChange={setProject} options={[{ value: '', label: 'None' }, ...(links?.projects ?? [])]} />
        <Select label="Goal" value={goal} onChange={setGoal} options={[{ value: '', label: 'None' }, ...(links?.goals ?? [])]} />
        <Select label="Habit" value={habit} onChange={setHabit} options={[{ value: '', label: 'None' }, ...(links?.habits ?? [])]} />
      </Sheet>
      {confirming && workout && (
        <ConfirmDialog
          title="Delete workout"
          text={`Delete "${workout.name}"?`}
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            void deleteWorkout(db, clock, workout.id).then(onClose);
          }}
        />
      )}
    </>
  );
}
