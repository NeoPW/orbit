import type { ExerciseKind } from '../../../core/db/schema.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import { Checkbox } from '../../../core/ui/components/Checkbox.tsx';
import { SegmentedControl } from '../../../core/ui/components/SegmentedControl.tsx';
import { Switch } from '../../../core/ui/components/Switch.tsx';
import { TextField } from '../../../core/ui/components/TextField.tsx';
import fieldStyles from '../../../core/ui/components/TextField.module.css';
import { MAX_WARMUPS, type TargetErrors, type TargetInput } from '../domain/plans.ts';
import styles from './WorkoutSheet.module.css';

const WARMUPS = Array.from({ length: MAX_WARMUPS + 1 }, (_, n) => ({ value: n, label: n === 0 ? 'None' : String(n) }));

export interface TargetEditorProps {
  kind: ExerciseKind;
  value: TargetInput;
  errors: TargetErrors;
  onChange: (value: TargetInput) => void;
  onRemove: () => void;
}

/** The fields of one exercise's target in the workout form. */
export function TargetEditor({ kind, value, errors, onChange, onRemove }: TargetEditorProps) {
  const set = (over: Partial<TargetInput>) => onChange({ ...value, ...over });
  return (
    <div className={styles.target}>
      <div className={styles.counts}>
        <TextField label="Sets" inputMode="numeric" value={value.sets} aria-invalid={errors.sets ? true : undefined} onChange={(e) => set({ sets: e.target.value })} />
        <TextField label="Reps from" inputMode="numeric" value={value.repMin} aria-invalid={errors.reps ? true : undefined} onChange={(e) => set({ repMin: e.target.value })} />
        <TextField label="Reps to" inputMode="numeric" value={value.repMax} aria-invalid={errors.reps ? true : undefined} onChange={(e) => set({ repMax: e.target.value })} />
      </div>
      {errors.sets && <p className={fieldStyles.error}>{errors.sets}</p>}
      {errors.reps && <p className={fieldStyles.error}>{errors.reps}</p>}
      <Checkbox label="Last set to failure" checked={value.toFailure} onChange={(toFailure) => set({ toFailure })} />
      {kind === 'strength' && (
        <div className={styles.labelled}>
          <span>Warm-up sets</span>
          <SegmentedControl label="Warm-up sets" options={WARMUPS} value={value.warmups} onChange={(warmups) => set({ warmups })} />
        </div>
      )}
      <Switch label="Progression" checked={value.progression} onChange={(progression) => set({ progression })} />
      {value.progression && (
        <TextField
          label={kind === 'bodyweight' ? 'Added weight step (kg)' : 'Weight step (kg)'}
          inputMode="decimal"
          value={value.step}
          error={errors.step}
          onChange={(e) => set({ step: e.target.value })}
        />
      )}
      <Button variant="ghost" className={styles.removeTarget} onClick={onRemove}>
        Remove target
      </Button>
    </div>
  );
}
