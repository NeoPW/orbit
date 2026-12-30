import { useState, type CSSProperties } from 'react';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { TextField } from '../../../core/ui/components/TextField.tsx';
import { itemColor } from '../../../core/ui/colors.ts';
import type { Exercise } from '../data/exercises-repository.ts';
import { KIND_COLORS } from '../domain/workouts.ts';
import styles from './SessionScreen.module.css';

export interface AddExerciseSheetProps {
  /** The exercises that can be added, by name. */
  exercises: Exercise[];
  onAdd: (exerciseId: string) => void;
  onClose: () => void;
}

/** Picks an exercise to add to the session: a search by name and the list; a tap (or Enter for the first match) adds it. */
export function AddExerciseSheet({ exercises, onAdd, onClose }: AddExerciseSheetProps) {
  const [query, setQuery] = useState('');
  const wanted = query.trim().toLowerCase();
  const matches = exercises.filter((e) => e.name.toLowerCase().includes(wanted));
  const add = (id: string) => {
    onAdd(id);
    onClose();
  };
  return (
    <Sheet title="Add exercise" onClose={onClose} onSave={matches[0] ? () => add(matches[0]!.id) : undefined} saveLabel={`Add ${matches[0]?.name ?? ''}`} guard={false}>
      <TextField label="Search" value={query} enterKeyHint="go" onChange={(e) => setQuery(e.target.value)} />
      {matches.length === 0 ? (
        <p className={styles.last}>{exercises.length === 0 ? 'Every exercise is in this session' : 'No exercise matches'}</p>
      ) : (
        <ul className={styles.pickList}>
          {matches.map((exercise) => (
            <li key={exercise.id}>
              <button type="button" className={styles.pick} onClick={() => add(exercise.id)}>
                <span className={styles.kindDot} style={{ '--kind': itemColor(KIND_COLORS[exercise.kind]) } as CSSProperties} aria-hidden="true" />
                {exercise.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
