import { useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import fieldStyles from '../../../core/ui/components/TextField.module.css';
import { deleteSet, updateSet, type SessionExerciseView, type SessionSet } from '../data/sessions-repository.ts';
import { toInput, type SetInput } from '../domain/sessions.ts';
import styles from './SessionScreen.module.css';
import { fieldsOf, showValue, type FieldDef } from './set-fields.ts';
import { SetValueSheet } from './SetValueSheet.tsx';

const clock = () => new Date();

/** Edits or deletes one logged set; each value opens the value sheet. */
export function SetSheet({ exercise, set, onClose }: { exercise: SessionExerciseView; set: SessionSet; onClose: () => void }) {
  const { db } = useServices();
  const [value, setValue] = useState<SetInput>(() => toInput(set));
  const [error, setError] = useState<string | null>(null);
  const [typing, setTyping] = useState<FieldDef | null>(null);

  async function save() {
    const result = await updateSet(db, clock, set.id, value);
    if (!result.ok) return setError(result.error);
    onClose();
  }

  return (
    <>
      <Sheet title={`Set of ${exercise.name}`} onClose={onClose} onSave={() => void save()} onDelete={() => void deleteSet(db, clock, set.id).then(onClose)} guard={false}>
        {fieldsOf(exercise, true).map((def) => (
          <button key={def.field} type="button" className={styles.valueField} onClick={() => setTyping(def)}>
            <span>{def.type === 'added' ? 'Added weight (− for assistance)' : def.label}</span>
            <strong>
              {showValue(def, value[def.field])} {value[def.field] ? def.unit : ''}
            </strong>
          </button>
        ))}
        {error && <p className={fieldStyles.error}>{error}</p>}
      </Sheet>
      {typing && (
        <SetValueSheet
          exercise={exercise}
          def={typing}
          set="logged set"
          initial={value[typing.field]}
          onApply={(text) => {
            setValue((v) => ({ ...v, [typing.field]: text }));
            setError(null);
          }}
          onClose={() => setTyping(null)}
        />
      )}
    </>
  );
}
