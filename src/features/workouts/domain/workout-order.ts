/** The exercises of the workout form in order, with those linked with their successor ("Superset with next"). */
export interface WorkoutOrder {
  ids: string[];
  supersets: ReadonlySet<string>;
}

/** The last exercise has nothing to link with. */
function unlinkLast(ids: string[], supersets: ReadonlySet<string>): WorkoutOrder {
  const next = new Set(supersets);
  const last = ids.at(-1);
  if (last !== undefined) next.delete(last);
  return { ids, supersets: next };
}

/** Moves the exercise at `from` to place `to`; its link goes with it. Unchanged when either place is outside the list. */
export function moveExercise(order: WorkoutOrder, from: number, to: number): WorkoutOrder {
  const { ids, supersets } = order;
  if (from === to || from < 0 || from >= ids.length || to < 0 || to >= ids.length) return order;
  const next = [...ids];
  next.splice(to, 0, ...next.splice(from, 1));
  return unlinkLast(next, supersets);
}

/** Removes the exercise at `index`; an exercise linked with it is linked with the one that follows. */
export function removeExercise({ ids, supersets }: WorkoutOrder, index: number): WorkoutOrder {
  const links = new Set(supersets);
  const gone = ids[index];
  if (gone !== undefined) links.delete(gone);
  return unlinkLast(
    ids.filter((_, i) => i !== index),
    links,
  );
}
