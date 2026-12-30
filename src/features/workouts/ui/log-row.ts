import { useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { logSet, type SessionExerciseView } from '../data/sessions-repository.ts';
import type { ExerciseState } from '../domain/flow.ts';
import { toInput, validateSet, type SetInput, type SetValues } from '../domain/sessions.ts';
import { clearDraft, rowKey, setDrafts, useDrafts } from './session-drafts.ts';

const clock = () => new Date();

type Row = ExerciseState['current'];

/** The values of the sets still to log: their suggestions with what was typed over them, and logging one. */
export function useRowValues(state: ExerciseState<SessionExerciseView>, onLogged: (values: SetValues, warmup: boolean) => void) {
  const { db } = useServices();
  const { exercise } = state;
  const drafts = useDrafts();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const draftOf = (row: Row) => drafts[rowKey(exercise.id, row)] ?? {};
  const valuesOf = (row: Row): SetInput => ({ ...toInput(row.suggestion), ...draftOf(row) });

  function type(row: Row, values: Partial<SetInput>) {
    const key = rowKey(exercise.id, row);
    setDrafts([key], values);
    setErrors((all) => Object.fromEntries(Object.entries(all).filter(([k]) => k !== key)));
  }

  /** The value for the row and every planned row like it (warm-ups keep their own weights). */
  function typeAll(row: Row, values: Partial<SetInput>) {
    const planned = state.rows.filter((r) => r.kind === 'planned' && r.warmup === row.warmup);
    setDrafts([...new Set([row, ...planned].map((r) => rowKey(exercise.id, r)))], values);
  }

  /** Logs the row's values as the next set. */
  async function log(row: Row) {
    if (saving) return;
    const key = rowKey(exercise.id, row);
    const input = valuesOf(row);
    const warmup = row.warmup ?? false;
    setSaving(true);
    try {
      const result = await logSet(db, clock, exercise.id, input, { warmup });
      if (!result.ok) return setErrors((all) => ({ ...all, [key]: result.error }));
      clearDraft(key);
      const valid = validateSet(exercise.kind, input);
      if (valid.ok) onLogged(valid.values, warmup);
    } finally {
      setSaving(false);
    }
  }

  return { draftOf, valuesOf, type, typeAll, log, saving, errorOf: (row: Row) => errors[rowKey(exercise.id, row)] };
}
