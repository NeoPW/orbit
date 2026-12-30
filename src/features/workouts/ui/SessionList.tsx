import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import type { Exercise } from '../data/exercises-repository.ts';
import { addSessionExercise, type SessionExerciseView, type WorkoutSession } from '../data/sessions-repository.ts';
import { currentExercise, groupsOf, type ExerciseState } from '../domain/flow.ts';
import { AddExerciseSheet } from './AddExerciseSheet.tsx';
import { afterLogged } from './after-set.ts';
import { ExerciseCard } from './ExerciseCard.tsx';
import styles from './SessionScreen.module.css';
import { useWorkoutTimers } from './workout-timers.ts';

const clock = () => new Date();

export interface SessionListProps {
  session: WorkoutSession;
  states: ExerciseState<SessionExerciseView>[];
  /** The exercises that can be added. */
  addable: Exercise[];
  /** Opens the focus view of a session exercise. */
  onOpen: (id: string) => void;
}

/**
 * The session's exercises (see openspec workouts, "Session exercise list"): in a running session done ones collapsed,
 * the current one expanded and superset groups together; a finished session shows every exercise with its sets.
 */
export function SessionList({ session, states, addable, onOpen }: SessionListProps) {
  const { db } = useServices();
  const { run } = useWorkoutTimers();
  const [adding, setAdding] = useState(false);
  const running = session.endedAt === null;
  const current = currentExercise(states);
  const start = running ? states.find((s) => s.exercise.sets.length === 0 && !s.exercise.deleted) : undefined;
  const card = (state: ExerciseState<SessionExerciseView>) => {
    const { exercise } = state;
    const at = states.indexOf(state);
    return (
      <ExerciseCard
        key={exercise.id}
        state={state}
        first={at === 0}
        lastInList={at === states.length - 1}
        others={addable}
        running={running}
        expanded={!running || current === exercise.id || run?.sessionExerciseId === exercise.id}
        highlighted={start === state}
        onOpen={() => onOpen(exercise.id)}
        onLogged={(values, warmup) => void afterLogged(states, exercise, values, warmup, running)}
      />
    );
  };

  return (
    <>
      {groupsOf(states).map((group) =>
        group.length > 1 ? (
          <section key={group[0]!.exercise.id} className={styles.superset} aria-label="Superset">
            <h2 className={styles.supersetTitle}>Superset</h2>
            {group.map(card)}
          </section>
        ) : (
          card(group[0]!)
        ),
      )}

      <Button icon={<Plus />} onClick={() => setAdding(true)} className={styles.addExercise}>
        Add exercise
      </Button>
      {start && (
        <Button variant="primary" className={styles.startWith} onClick={() => onOpen(start.exercise.id)}>
          Start with {start.exercise.name}
        </Button>
      )}
      {adding && (
        <AddExerciseSheet exercises={addable} onAdd={(exerciseId) => void addSessionExercise(db, clock, session.id, exerciseId)} onClose={() => setAdding(false)} />
      )}
    </>
  );
}
