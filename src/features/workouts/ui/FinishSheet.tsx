import { useState } from 'react';
import { useLiveQuery } from '../../../core/db/live.ts';
import { Checkbox } from '../../../core/ui/components/Checkbox.tsx';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { finishPreview, type WorkoutSession } from '../data/sessions-repository.ts';
import styles from './SessionScreen.module.css';

const names = new Intl.ListFormat('en-GB', { type: 'conjunction' });

export interface FinishSheetProps {
  session: WorkoutSession;
  /** Finishes the session, adding the ticked exercises to its workout. */
  onFinish: (addToPlan: string[]) => void;
  onClose: () => void;
}

/** The confirmation of finishing a session (see openspec workouts, "Finish confirmation"). */
export function FinishSheet({ session, onFinish, onClose }: FinishSheetProps) {
  const preview = useLiveQuery((db) => finishPreview(db, session.id), [session.id]);
  const [added, setAdded] = useState<string[]>([]);
  const empty = preview?.empty ?? [];
  return (
    <Sheet title={`Finish ${session.name}?`} onClose={onClose} onSave={preview ? () => onFinish(added) : undefined} saveLabel="Finish" guard={false}>
      <p className={styles.note}>Its time is logged as work.</p>
      {empty.length > 0 && (
        <p className={styles.note}>
          {names.format(empty)} {empty.length === 1 ? 'has no sets and is' : 'have no sets and are'} left out of this session
          {preview?.workout ? '; the workout plan stays the same' : ''}.
        </p>
      )}
      {preview?.addable.map(({ exerciseId, name }) => (
        <Checkbox
          key={exerciseId}
          label={`Add ${name} to the ${preview.workout} plan`}
          checked={added.includes(exerciseId)}
          onChange={(on) => setAdded((list) => (on ? [...list, exerciseId] : list.filter((id) => id !== exerciseId)))}
        />
      ))}
    </Sheet>
  );
}
