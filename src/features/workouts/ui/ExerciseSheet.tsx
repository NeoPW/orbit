import { useState } from 'react';
import { useLiveQuery } from '../../../core/db/live.ts';
import { useServices } from '../../../app/services.ts';
import type { DistanceUnit, Equipment, ExerciseKind } from '../../../core/db/schema.ts';
import { ConfirmDialog } from '../../../core/ui/components/ConfirmDialog.tsx';
import { SegmentedControl } from '../../../core/ui/components/SegmentedControl.tsx';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { TextField } from '../../../core/ui/components/TextField.tsx';
import { createExercise, deleteExercise, exerciseHasSets, updateExercise, type Exercise } from '../data/exercises-repository.ts';
import styles from './ExerciseSheet.module.css';
import { formatSetDuration } from '../domain/sessions.ts';
import { DEFAULT_BAR_KG, parseBar, parseTiming, timingOf, type ExerciseErrors } from '../domain/workouts.ts';

export const KIND_OPTIONS: { value: ExerciseKind; label: string }[] = [
  { value: 'strength', label: 'Strength' },
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'endurance', label: 'Endurance' },
  { value: 'timed', label: 'Timed' },
];

const UNIT_OPTIONS: { value: DistanceUnit; label: string }[] = [
  { value: 'km', label: 'km' },
  { value: 'm', label: 'm' },
];

const EQUIPMENT_OPTIONS: { value: Equipment | 'other'; label: string }[] = [
  { value: 'barbell', label: 'Barbell' },
  { value: 'dumbbell', label: 'Dumbbells' },
  { value: 'machine', label: 'Machine' },
  { value: 'other', label: 'Other' },
];

const clock = () => new Date();

export interface ExerciseSheetProps {
  /** The exercise to edit; a new exercise without it. */
  exercise?: Exercise;
  /** The name a new exercise starts with. */
  initialName?: string;
  /** Called with a new exercise's id, before `onClose`. */
  onCreated?: (id: string) => void;
  onClose: () => void;
}

export function ExerciseSheet({ exercise, initialName, onCreated, onClose }: ExerciseSheetProps) {
  const { db } = useServices();
  const [name, setName] = useState(exercise?.name ?? initialName ?? '');
  const [kind, setKind] = useState<ExerciseKind>(exercise?.kind ?? 'strength');
  const [unit, setUnit] = useState<DistanceUnit>(exercise?.distanceUnit ?? 'km');
  const initialTiming = timingOf(exercise ?? { holdSeconds: null, rounds: null, switchSeconds: null });
  const [hold, setHold] = useState(formatSetDuration(initialTiming.holdSeconds));
  const [rounds, setRounds] = useState(String(initialTiming.rounds));
  const [switchTime, setSwitchTime] = useState(formatSetDuration(initialTiming.switchSeconds));
  const [equipment, setEquipment] = useState<Equipment | 'other'>(exercise?.equipment ?? 'other');
  const [bar, setBar] = useState(String(exercise?.barKg ?? DEFAULT_BAR_KG));
  const [errors, setErrors] = useState<ExerciseErrors>({});
  const [confirming, setConfirming] = useState(false);
  const locked = useLiveQuery(async (database) => (exercise ? exerciseHasSets(database, exercise.id) : false), [exercise?.id]) ?? false;

  async function save() {
    const timing = kind === 'timed' ? parseTiming({ hold, rounds, switchTime }) : null;
    if (timing && !timing.ok) return setErrors(timing.errors);
    const barbell = kind === 'strength' && equipment === 'barbell' ? parseBar(bar) : null;
    if (barbell && !barbell.ok) return setErrors({ bar: barbell.error });
    const input = {
      name,
      kind,
      distanceUnit: kind === 'endurance' ? unit : null,
      timing: timing?.timing ?? null,
      equipment: equipment === 'other' ? null : equipment,
      barKg: barbell?.barKg ?? null,
    };
    const result = exercise ? await updateExercise(db, clock, exercise.id, input) : await createExercise(db, clock, input);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    if (!exercise) onCreated?.(result.id);
    onClose();
  }

  return (
    <>
      <Sheet title={exercise ? 'Edit exercise' : 'New exercise'} onClose={onClose} onSave={() => void save()} onDelete={exercise ? () => setConfirming(true) : undefined}>
        <TextField
          label="Name"
          value={name}
          error={errors.name}
          onChange={(event) => {
            setName(event.target.value);
            setErrors({});
          }}
        />
        <fieldset className={styles.type} disabled={locked}>
          <SegmentedControl label="Type" options={KIND_OPTIONS} value={kind} onChange={setKind} />
          {kind === 'endurance' && <SegmentedControl label="Distance unit" options={UNIT_OPTIONS} value={unit} onChange={setUnit} />}
          {locked && <p className={styles.note}>The type is fixed once the exercise has sets</p>}
        </fieldset>
        {kind === 'strength' && (
          <div className={styles.equipment}>
            <SegmentedControl label="Equipment" options={EQUIPMENT_OPTIONS} value={equipment} onChange={setEquipment} />
            {equipment === 'barbell' && (
              <TextField
                label="Bar weight (kg)"
                inputMode="decimal"
                value={bar}
                error={errors.bar}
                onChange={(e) => {
                  setBar(e.target.value);
                  setErrors((current) => ({ ...current, bar: undefined }));
                }}
              />
            )}
            {equipment === 'dumbbell' && <p className={styles.note}>Log the weight of one dumbbell</p>}
          </div>
        )}
        {kind === 'timed' && (
          <div className={styles.timing}>
            <TextField label="Hold" inputMode="numeric" value={hold} error={errors.hold} onChange={(e) => setHold(e.target.value)} />
            <TextField label="Rounds" inputMode="numeric" value={rounds} error={errors.rounds} onChange={(e) => setRounds(e.target.value)} />
            <TextField label="Switch" inputMode="numeric" value={switchTime} error={errors.switchTime} onChange={(e) => setSwitchTime(e.target.value)} />
          </div>
        )}
      </Sheet>
      {confirming && exercise && (
        <ConfirmDialog
          title="Delete exercise"
          text={`Delete "${exercise.name}"? It is removed from every workout that contains it.`}
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            void deleteExercise(db, clock, exercise.id).then(onClose);
          }}
        />
      )}
    </>
  );
}
