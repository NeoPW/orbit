import type { SessionExerciseView } from '../data/sessions-repository.ts';
import type { ExerciseState } from '../domain/flow.ts';
import { formatTarget } from '../domain/plans.ts';
import { formatSet, pace, type SetInput, type SetValues } from '../domain/sessions.ts';
import { timingOf } from '../domain/workouts.ts';
import type { ValueField } from './ValueSheet.tsx';

/** One value of a set as the rows, the focus view and the value sheet show it. */
export interface FieldDef {
  field: keyof SetInput;
  type: ValueField;
  /** The column title in the set rows. */
  title: string;
  label: string;
  unit: string;
}

/** The values of a set of the exercise; a bodyweight set has an added weight only when `withAdded`. */
export function fieldsOf(exercise: Pick<SessionExerciseView, 'kind' | 'distanceUnit'>, withAdded: boolean): FieldDef[] {
  const reps: FieldDef = { field: 'reps', type: 'reps', title: 'Reps', label: 'Reps', unit: 'reps' };
  const duration: FieldDef = { field: 'duration', type: 'duration', title: 'Time', label: 'Time', unit: '' };
  switch (exercise.kind) {
    case 'strength':
      return [{ field: 'weight', type: 'weight', title: 'kg', label: 'Weight', unit: 'kg' }, reps];
    case 'bodyweight':
      return withAdded ? [reps, { field: 'weight', type: 'added', title: '+kg', label: 'Added weight', unit: 'kg' }] : [reps];
    case 'endurance': {
      const unit = exercise.distanceUnit ?? 'km';
      return [{ field: 'distance', type: 'distance', title: 'Dist.', label: 'Distance', unit }, duration];
    }
    case 'timed':
      return [duration];
  }
}

/** A typed value as shown: an added weight with its sign. */
export function showValue(def: FieldDef, text: string): string {
  if (def.type !== 'added') return text || '–';
  const n = Number(text.replace(',', '.').replace('−', '-'));
  if (!text || n === 0) return '–';
  return Number.isNaN(n) ? text : `${n > 0 ? '+' : '−'}${Math.abs(n)}`;
}

/** One set as text, with the pace for endurance. */
export function setText(exercise: SessionExerciseView, set: SetValues): string {
  const text = formatSet(exercise.kind, set, exercise.distanceUnit);
  if (exercise.kind !== 'endurance' || !set.distance || !set.durationSeconds) return text;
  return `${text} · ${pace(set.distance, set.durationSeconds, exercise.distanceUnit ?? 'km')}`;
}

/** What the list says about an exercise in one line: its sets once done, else its target, rounds or last time. */
export function summaryOf({ exercise, progress, last }: ExerciseState<SessionExerciseView>): string {
  const sets = (list: readonly SetValues[]) => list.map((s) => setText(exercise, s)).join(', ');
  if (progress.done) return sets(exercise.sets.filter((set) => !set.warmup));
  if (exercise.plan?.target) return formatTarget(exercise.plan.target);
  if (exercise.kind === 'timed') {
    const timing = timingOf(exercise);
    return `${timing.rounds} × ${timing.holdSeconds} s hold`;
  }
  return last ? `Last ${sets(last.sets)}` : '';
}

export function progressText({ progress }: ExerciseState): string {
  if (progress.planned > 0) return `${progress.logged}/${progress.planned}`;
  return progress.logged > 0 ? String(progress.logged) : '';
}
