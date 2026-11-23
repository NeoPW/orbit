// Where a task dragged on Home lands: To do and the more tasks below it form one drag area (see openspec home,
// "Reorder To do", "Move a task into To do", "Move a next step out of To do", "Reorder the more tasks").

export interface DropRow {
  id: string;
  /** Null for a task outside projects (standalone or assigned to a goal). */
  projectId: string | null;
}

/** Where the pointer is: an insertion point in To do or in the more tasks, counted without the dragged task. */
export interface DropSlot {
  zone: 'todo' | 'more';
  index: number;
}

/**
 * The move a drop makes, or null when the task stays where it is:
 * - `todo`: a To do task to `index` of To do
 * - `into`: a more task becomes a next step at `index` of To do
 * - `out`: a To do task leaves the next steps, to `index` among its project's other open tasks
 * - `within`: a more task to `index` among its project's other open tasks
 */
export type HomeDrop = { kind: 'todo' | 'into' | 'out' | 'within'; index: number } | null;

/** The first and the after-last index of the project's run in `rows`, or null when it has none. */
function runOf(rows: readonly DropRow[], projectId: string): { start: number; end: number } | null {
  const start = rows.findIndex((r) => r.projectId === projectId);
  if (start < 0) return null;
  let end = start;
  while (end < rows.length && rows[end]?.projectId === projectId) end += 1;
  return { start, end };
}

const clamp = (index: number, max: number) => Math.max(0, Math.min(Math.trunc(index), max));

/** The move for dropping task `id` at `slot`; `todo` and `more` are the lists as shown, the dragged task included. */
export function homeDrop(id: string, todo: readonly DropRow[], more: readonly DropRow[], slot: DropSlot): HomeDrop {
  const fromTodo = todo.findIndex((r) => r.id === id);
  const fromMore = more.findIndex((r) => r.id === id);
  const dragged = todo[fromTodo] ?? more[fromMore];
  if (!dragged) return null;
  const todoRest = todo.filter((r) => r.id !== id);
  const moreRest = more.filter((r) => r.id !== id);

  if (slot.zone === 'todo') {
    const index = clamp(slot.index, todoRest.length);
    if (fromTodo >= 0) return index === fromTodo ? null : { kind: 'todo', index };
    return { kind: 'into', index };
  }

  if (!dragged.projectId) return null;
  const index = clamp(slot.index, moreRest.length);
  const run = runOf(moreRest, dragged.projectId);
  const inRun = run !== null && index >= run.start && index <= run.end;
  if (fromTodo >= 0) return { kind: 'out', index: inRun ? index - run.start : 0 };
  if (!inRun) return null;
  const within = index - run.start;
  const own = runOf(more, dragged.projectId);
  return own && fromMore - own.start === within ? null : { kind: 'within', index: within };
}

/** The row that shows the drop line for `drop` and on which side; null when no row can (a group not shown yet). */
export function dropMarker(
  id: string,
  todo: readonly DropRow[],
  more: readonly DropRow[],
  drop: HomeDrop,
): { id: string; side: 'before' | 'after' } | null {
  if (!drop) return null;
  const at = (rows: readonly DropRow[], index: number) => {
    const row = rows[index];
    if (row) return { id: row.id, side: 'before' as const };
    const last = rows[rows.length - 1];
    return last ? { id: last.id, side: 'after' as const } : null;
  };
  if (drop.kind === 'todo' || drop.kind === 'into')
    return at(
      todo.filter((r) => r.id !== id),
      drop.index,
    );
  const projectId = (todo.find((r) => r.id === id) ?? more.find((r) => r.id === id))?.projectId;
  const moreRest = more.filter((r) => r.id !== id);
  const run = projectId ? runOf(moreRest, projectId) : null;
  return run ? at(moreRest.slice(run.start, run.end), drop.index) : null;
}
