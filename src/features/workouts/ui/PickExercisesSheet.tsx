import { Check, Plus } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { BottomSheet } from '../../../core/ui/components/BottomSheet.tsx';
import { Button } from '../../../core/ui/components/Button.tsx';
import { TextField } from '../../../core/ui/components/TextField.tsx';
import { itemColor } from '../../../core/ui/colors.ts';
import { tapFeedback } from '../../../core/ui/haptics.ts';
import type { Exercise } from '../data/exercises-repository.ts';
import { KIND_COLORS, matchingExercises } from '../domain/workouts.ts';
import { ExerciseSheet, KIND_OPTIONS } from './ExerciseSheet.tsx';
import styles from './PickExercisesSheet.module.css';
import list from './SessionScreen.module.css';

export interface PickExercisesSheetProps {
  /** The exercises that can be added, by name. */
  exercises: Exercise[];
  /** No exercise exists at all, so none is left out because the workout has it. */
  none: boolean;
  /** The ticked exercises, in the order they were ticked. */
  onAdd: (exerciseIds: string[]) => void;
  onClose: () => void;
}

const kindLabel = (exercise: Exercise) => KIND_OPTIONS.find((o) => o.value === exercise.kind)?.label;

/** Picks exercises to add to a workout: a search, several ticks, and creating a new exercise, which comes back ticked. */
export function PickExercisesSheet({ exercises, none, onAdd, onClose }: PickExercisesSheetProps) {
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  /** The name the new exercise form starts with while it is open. */
  const [creating, setCreating] = useState<string | null>(null);
  const matches = matchingExercises(exercises, query);

  function toggle(id: string) {
    tapFeedback();
    setPicked((current) => (current.includes(id) ? current.filter((p) => p !== id) : [...current, id]));
  }

  return (
    <>
      <BottomSheet label="Add exercises" title="Add exercises" onClose={onClose}>
        <div className={styles.content}>
          <Button variant="ghost" icon={<Plus />} className={styles.create} onClick={() => setCreating(matches.length === 0 ? query.trim() : '')}>
            New exercise
          </Button>
          <TextField
            label="Search"
            value={query}
            enterKeyHint="search"
            onChange={(e) => setQuery(e.target.value)}
            // Enter only puts the keyboard away.
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          {matches.length === 0 ? (
            <p className={styles.empty}>{none ? 'No exercises yet' : exercises.length === 0 ? 'Every exercise is in this workout' : 'No exercise matches'}</p>
          ) : (
            <ul className={list.pickList} aria-label="Exercises to add">
              {matches.map((exercise) => {
                const on = picked.includes(exercise.id);
                return (
                  <li key={exercise.id}>
                    <button type="button" role="checkbox" aria-checked={on} className={list.pick} onClick={() => toggle(exercise.id)}>
                      <span className={list.kindDot} style={{ '--kind': itemColor(KIND_COLORS[exercise.kind]) } as CSSProperties} aria-hidden="true" />
                      <span className={styles.name}>{exercise.name}</span>
                      <span className={styles.kind}>{kindLabel(exercise)}</span>
                      <span className={styles.tick} aria-hidden="true">
                        {on && <Check />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className={styles.footer}>
            <Button variant="primary" className={styles.add} disabled={picked.length === 0} onClick={() => onAdd(picked)}>
              {picked.length === 0 ? 'Add exercises' : `Add ${picked.length} ${picked.length === 1 ? 'exercise' : 'exercises'}`}
            </Button>
          </div>
        </div>
      </BottomSheet>
      {creating !== null && (
        <ExerciseSheet
          initialName={creating}
          onCreated={(id) => {
            setPicked((current) => [...current, id]);
            setQuery('');
          }}
          onClose={() => setCreating(null)}
        />
      )}
    </>
  );
}
