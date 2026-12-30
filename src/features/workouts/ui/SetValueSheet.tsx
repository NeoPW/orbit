import type { SessionExerciseView } from '../data/sessions-repository.ts';
import { pictureFor } from '../domain/equipment.ts';
import type { FieldDef } from './set-fields.ts';
import { ValueSheet } from './ValueSheet.tsx';

export interface SetValueSheetProps {
  exercise: SessionExerciseView;
  def: FieldDef;
  /** The set's number, as in the title. */
  set: string;
  initial: string;
  onApply: (value: string) => void;
  onSameForAll?: (value: string) => void;
  onClose: () => void;
}

/** The value sheet of one value of a set, with the picture of the exercise's weight. */
export function SetValueSheet({ exercise, def, set, ...props }: SetValueSheetProps) {
  const weighs = def.type === 'weight' || def.type === 'added';
  return (
    <ValueSheet
      title={`${def.label} · ${set}`}
      field={def.type}
      unit={def.unit}
      picture={weighs ? (weight) => pictureFor(exercise, weight) : undefined}
      {...props}
    />
  );
}
