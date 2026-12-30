import { and, eq, inArray } from 'drizzle-orm';
import type { Db } from '../../../core/db/drizzle.ts';
import { createFields, deleteFields, newId, notDeleted, updateFields, type Clock } from '../../../core/db/records.ts';
import { goals, logEntries, projects, tasks } from '../../../core/db/schema.ts';
import { projectColor } from '../../../core/ui/colors.ts';
import { hasHomeOrder, hasManualOrder, positionBetween, positionTooClose, sortOpenTasks, sortTodo } from '../domain/tasks.ts';

export type Task = typeof tasks.$inferSelect;

export interface TaskInput {
  title: string;
  notes: string;
  /** `yyyy-mm-dd`, or null. */
  dueDate: string | null;
  /** At most one assignment is kept; a project wins over a goal. */
  projectId: string | null;
  goalId: string | null;
}

/** The choice in the "What's the next step?" prompt (cancel never reaches the repository). */
export type NextStepChoice = { kind: 'direct' } | { kind: 'new'; title: string } | { kind: 'pick'; taskIds: string[] } | { kind: 'skip' };

/** What undo needs to restore a completed task. */
export interface CompletedTask {
  taskId: string;
  logEntryId: string;
  /** Whether the task was a next step before completing. */
  wasNextStep: boolean;
  /** The task created by a `new` choice, if any. */
  createdTaskId: string | null;
}

/** A task with the data its rank and display need from its project or goal. */
export interface TaskView {
  task: Task;
  projectTitle: string | null;
  /** CSS colour of its project (`var(--pcN)`); null for a task outside a project. */
  projectColor: string | null;
  projectDeadline: string | null;
  /** End date of the project's goal (for the project's effective deadline). */
  projectGoalEnd: string | null;
  goalTitle: string | null;
  /** End date of the goal the task is assigned to directly. */
  goalEnd: string | null;
}

function assignment(input: { projectId: string | null; goalId: string | null }) {
  return input.projectId ? { projectId: input.projectId, goalId: null } : { projectId: null, goalId: input.goalId };
}

async function loadTask(db: Db, id: string): Promise<Task | undefined> {
  const [row] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, id), notDeleted(tasks)));
  return row;
}

export async function toViews(db: Db, rows: Task[]): Promise<TaskView[]> {
  const projectIds = [...new Set(rows.flatMap((t) => (t.projectId ? [t.projectId] : [])))];
  const projectRows = projectIds.length ? await db.select().from(projects).where(inArray(projects.id, projectIds)) : [];
  const goalIds = [...new Set([...rows.flatMap((t) => (t.goalId ? [t.goalId] : [])), ...projectRows.flatMap((p) => (p.goalId ? [p.goalId] : []))])];
  const goalRows = goalIds.length ? await db.select().from(goals).where(inArray(goals.id, goalIds)) : [];
  const projectById = new Map(projectRows.map((p) => [p.id, p]));
  const goalById = new Map(goalRows.map((g) => [g.id, g]));
  return rows.map((task) => {
    const project = task.projectId ? projectById.get(task.projectId) : undefined;
    const projectGoal = project?.goalId ? goalById.get(project.goalId) : undefined;
    const goal = task.goalId ? goalById.get(task.goalId) : undefined;
    return {
      task,
      projectTitle: project?.title ?? null,
      projectColor: project ? projectColor(project) : null,
      projectDeadline: project?.deadline ?? null,
      projectGoalEnd: projectGoal?.endDate ?? null,
      goalTitle: goal?.title ?? null,
      goalEnd: goal?.endDate ?? null,
    };
  });
}

/** One task of any status; undefined when missing or deleted. */
export async function getTask(db: Db, id: string): Promise<TaskView | undefined> {
  const row = await loadTask(db, id);
  return row ? (await toViews(db, [row]))[0] : undefined;
}

/** A project's open tasks in open-task order, next steps first. */
export async function listOpenTasksOfProject(db: Db, projectId: string): Promise<Task[]> {
  const rows = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.projectId, projectId), eq(tasks.status, 'open'), notDeleted(tasks)));
  return sortOpenTasks(rows, { nextStepsFirst: true });
}

/** The project's open next-step tasks. */
export async function listOpenNextSteps(db: Db, projectId: string): Promise<Task[]> {
  return (await listOpenTasksOfProject(db, projectId)).filter((t) => t.isNextStep);
}

/** Open tasks assigned to a goal, in open-task order. */
export async function listOpenTasksOfGoal(db: Db, goalId: string): Promise<Task[]> {
  const rows = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.goalId, goalId), eq(tasks.status, 'open'), notDeleted(tasks)));
  return sortOpenTasks(rows);
}

/** Creates an open task, never a next step; returns its id. */
/** All open tasks (not only the To do list) with their project's title and colour, for suggestions. */
export async function listOpenTasks(db: Db): Promise<TaskView[]> {
  const rows = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.status, 'open'), notDeleted(tasks)))
    .orderBy(tasks.title);
  return toViews(db, rows);
}

export async function createTask(db: Db, clock: Clock, input: TaskInput): Promise<string> {
  const fields = createFields(clock);
  await db.insert(tasks).values({
    ...fields,
    title: input.title.trim(),
    notes: input.notes.trim(),
    dueDate: input.dueDate,
    ...assignment(input),
    status: 'open',
    isNextStep: false,
  });
  return fields.id;
}

/** Updates a task; a task that leaves its project (or has none) is no longer a next step. */
export async function updateTask(db: Db, clock: Clock, id: string, input: TaskInput): Promise<void> {
  const previous = await loadTask(db, id);
  if (!previous) return;
  const assigned = assignment(input);
  await db
    .update(tasks)
    .set({
      ...updateFields(clock),
      title: input.title.trim(),
      notes: input.notes.trim(),
      dueDate: input.dueDate,
        ...assigned,
      isNextStep: assigned.projectId !== null && assigned.projectId === previous.projectId ? previous.isNextStep : false,
      // A manual position belongs to the list the task is in.
      sortOrder: assigned.projectId === previous.projectId && assigned.goalId === previous.goalId ? previous.sortOrder : null,
    })
    .where(eq(tasks.id, id));
}

/** Changes only a task's due date (`yyyy-mm-dd`, or null for none). */
export async function setDueDate(db: Db, clock: Clock, id: string, dueDate: string | null): Promise<void> {
  await db
    .update(tasks)
    .set({ ...updateFields(clock), dueDate })
    .where(and(eq(tasks.id, id), notDeleted(tasks)));
}

type BatchWrites = Parameters<Db['batch']>[0];

async function runBatch(db: Db, writes: unknown[]): Promise<void> {
  if (writes.length === 0) return;
  await db.batch(writes as unknown as BatchWrites);
}

/** The position columns a list can be ordered by: a project's list, or Home's To do. */
type PositionColumn = 'sortOrder' | 'homePosition';

/** The updates that give `ordered` the positions 0, 1, 2 … in `column`; `extra` adds fields for single tasks. Unchanged positions are skipped. */
function positionWrites(db: Db, clock: Clock, ordered: Task[], extra: Record<string, Partial<Task>> = {}, column: PositionColumn = 'sortOrder') {
  return ordered.flatMap((t, i) =>
    t[column] === i && !extra[t.id]
      ? []
      : [db.update(tasks).set({ ...updateFields(clock), ...extra[t.id], [column]: i }).where(eq(tasks.id, t.id))],
  );
}

/** Home's To do tasks in To do order: next steps of active projects and open tasks outside projects. */
export async function listTodoTasks(db: Db): Promise<Task[]> {
  const [open, active] = await Promise.all([
    db
      .select()
      .from(tasks)
      .where(and(eq(tasks.status, 'open'), notDeleted(tasks))),
    db
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.status, 'active'), notDeleted(projects))),
  ]);
  const activeIds = new Set(active.map((p) => p.id));
  return sortTodo(open.filter((t) => (t.projectId ? t.isNextStep && activeIds.has(t.projectId) : true)));
}

/**
 * Marks or unmarks an open task of a project as next step; other tasks are left unchanged.
 * On a list with a manual order, the task goes to the end of its new group. Marking a task as next step
 * also puts it at the end of Home's To do when that has a manual order.
 */
export async function setNextStep(db: Db, clock: Clock, id: string, isNextStep: boolean): Promise<void> {
  const task = await loadTask(db, id);
  if (!task || !task.projectId || (isNextStep && task.status !== 'open')) return;
  const writes: unknown[] = [];
  if (task.status === 'open' && task.isNextStep !== isNextStep) {
    const extra = { [id]: { isNextStep } };
    const list = await listOpenTasksOfProject(db, task.projectId);
    if (hasManualOrder(list)) {
      const rest = list.filter((t) => t.id !== id);
      const steps = rest.filter((t) => t.isNextStep);
      const others = rest.filter((t) => !t.isNextStep);
      const ordered = isNextStep ? [...steps, task, ...others] : [...steps, ...others, task];
      writes.push(...positionWrites(db, clock, ordered, extra));
    }
    if (isNextStep) {
      const todo = (await listTodoTasks(db)).filter((t) => t.id !== id);
      const [project] = await db.select({ status: projects.status }).from(projects).where(eq(projects.id, task.projectId));
      if (hasHomeOrder(todo) && project?.status === 'active') {
        writes.push(...positionWrites(db, clock, [...todo, task], extra, 'homePosition'));
      }
    }
  }
  if (writes.length) return runBatch(db, writes);
  await db
    .update(tasks)
    .set({ ...updateFields(clock), isNextStep })
    .where(eq(tasks.id, id));
}

/**
 * Moves an open task of a project to index `toIndex` of its group (the next steps, or the other tasks).
 * The first move gives every open task of the project a position; later moves write only the moved task.
 */
export async function moveTask(db: Db, clock: Clock, id: string, toIndex: number): Promise<void> {
  const task = await loadTask(db, id);
  if (!task || !task.projectId || task.status !== 'open') return;
  const list = await listOpenTasksOfProject(db, task.projectId);
  const group = list.filter((t) => t.isNextStep === task.isNextStep);
  const from = group.findIndex((t) => t.id === id);
  if (from < 0) return;
  const to = Math.max(0, Math.min(Math.trunc(toIndex), group.length - 1));
  if (to === from && hasManualOrder(list)) return;
  const reordered = group.filter((t) => t.id !== id);
  reordered.splice(to, 0, task);
  if (list.every((t) => t.sortOrder != null)) {
    const before = to > 0 ? (reordered[to - 1]?.sortOrder ?? null) : null;
    const after = to < reordered.length - 1 ? (reordered[to + 1]?.sortOrder ?? null) : null;
    const position = positionBetween(before, after);
    if (!positionTooClose(position, before, after)) {
      await db.update(tasks).set({ ...updateFields(clock), sortOrder: position }).where(eq(tasks.id, id));
      return;
    }
  }
  const other = list.filter((t) => t.isNextStep !== task.isNextStep);
  await runBatch(db, positionWrites(db, clock, task.isNextStep ? [...reordered, ...other] : [...other, ...reordered]));
}

/** Removes the manual positions of a project's open tasks, so the list is back in time-added order. */
export async function resetTaskOrder(db: Db, clock: Clock, projectId: string): Promise<void> {
  const list = await listOpenTasksOfProject(db, projectId);
  await runBatch(
    db,
    list.filter((t) => t.sortOrder != null).map((t) => db.update(tasks).set({ ...updateFields(clock), sortOrder: null }).where(eq(tasks.id, t.id))),
  );
}

/**
 * Completes an open task in one batch: done, log entry (source `task`), and
 * the chosen next steps. Returns what undo needs, or undefined when the task
 * is not open. `new` and `pick` apply only to a task of a project.
 */
export async function completeTask(db: Db, clock: Clock, id: string, choice: NextStepChoice): Promise<CompletedTask | undefined> {
  const task = await loadTask(db, id);
  if (!task || task.status !== 'open') return undefined;
  const now = clock().toISOString();
  const logEntryId = newId();
  let createdTaskId: string | null = null;

  const writes = [
    db
      .update(tasks)
      .set({
        ...updateFields(clock),
        status: 'done' as const,
        completedAt: now,
        isNextStep: false,
      })
      .where(eq(tasks.id, id)),
    db.insert(logEntries).values({
      ...createFields(clock, logEntryId),
      projectId: task.projectId,
      goalId: task.goalId,
      taskId: id,
      occurredAt: now,
      durationMinutes: null,
      note: task.title,
      source: 'task',
    }),
  ];

  if (task.projectId) {
    if (choice.kind === 'new' && choice.title.trim()) {
      const fields = createFields(clock);
      createdTaskId = fields.id;
      writes.push(
        db.insert(tasks).values({
          ...fields,
          title: choice.title.trim(),
          projectId: task.projectId,
          status: 'open',
          isNextStep: true,
        }) as never,
      );
    } else if (choice.kind === 'pick' && choice.taskIds.length > 0) {
      writes.push(
        db
          .update(tasks)
          .set({ ...updateFields(clock), isNextStep: true })
          .where(and(inArray(tasks.id, choice.taskIds), eq(tasks.projectId, task.projectId), eq(tasks.status, 'open'), notDeleted(tasks))) as never,
      );
    }
  }

  await db.batch(writes as [(typeof writes)[0], ...(typeof writes)[number][]]);
  return {
    taskId: id,
    logEntryId,
    wasNextStep: task.isNextStep,
    createdTaskId,
  };
}

/** Undoes completing: reopens the task, deletes its log entry and restores the next-step flag. Chosen next steps stay. */
export async function undoCompleteTask(db: Db, clock: Clock, completed: Pick<CompletedTask, 'taskId' | 'logEntryId' | 'wasNextStep'>): Promise<void> {
  await db.batch([
    db
      .update(tasks)
      .set({
        ...updateFields(clock),
        status: 'open',
        completedAt: null,
        isNextStep: completed.wasNextStep,
      })
      .where(eq(tasks.id, completed.taskId)),
    db.update(logEntries).set(deleteFields(clock)).where(eq(logEntries.id, completed.logEntryId)),
  ]);
}

/** Reopens a done task; its log entries stay and it is not a next step. */
export async function reopenTask(db: Db, clock: Clock, id: string): Promise<void> {
  await db
    .update(tasks)
    .set({ ...updateFields(clock), status: 'open', completedAt: null })
    .where(and(eq(tasks.id, id), notDeleted(tasks)));
}

/** Soft-deletes a task; its log entries remain. */
export async function deleteTask(db: Db, clock: Clock, id: string): Promise<void> {
  await db.update(tasks).set(deleteFields(clock)).where(eq(tasks.id, id));
}

/**
 * Applies the "What's the next step?" choice for a task that is already completed
 * (after a focus session): creates the new next step or marks the picked tasks, in one batch.
 */
export async function applyNextStepChoice(db: Db, clock: Clock, projectId: string, choice: NextStepChoice): Promise<void> {
  if (choice.kind === 'new' && choice.title.trim()) {
    await db.insert(tasks).values({
      ...createFields(clock),
      title: choice.title.trim(),
      projectId,
      status: 'open',
      isNextStep: true,
    });
  } else if (choice.kind === 'pick' && choice.taskIds.length > 0) {
    await db
      .update(tasks)
      .set({ ...updateFields(clock), isNextStep: true })
      .where(and(inArray(tasks.id, choice.taskIds), eq(tasks.projectId, projectId), eq(tasks.status, 'open'), notDeleted(tasks)));
  }
}

/**
 * Moves a task of Home's To do to index `toIndex` of the To do list. The first move gives every task of the list
 * a Home position; later moves write only the moved task, renumbering when the positions get too close.
 */
export async function moveTodoTask(db: Db, clock: Clock, id: string, toIndex: number): Promise<void> {
  const list = await listTodoTasks(db);
  const from = list.findIndex((t) => t.id === id);
  if (from < 0) return;
  const to = Math.max(0, Math.min(Math.trunc(toIndex), list.length - 1));
  if (to === from && hasHomeOrder(list)) return;
  const task = list[from] as Task;
  const reordered = list.filter((t) => t.id !== id);
  reordered.splice(to, 0, task);
  if (list.every((t) => t.homePosition != null)) {
    const before = to > 0 ? (reordered[to - 1]?.homePosition ?? null) : null;
    const after = to < reordered.length - 1 ? (reordered[to + 1]?.homePosition ?? null) : null;
    const position = positionBetween(before, after);
    if (!positionTooClose(position, before, after)) {
      await db.update(tasks).set({ ...updateFields(clock), homePosition: position }).where(eq(tasks.id, id));
      return;
    }
  }
  await runBatch(db, positionWrites(db, clock, reordered, {}, 'homePosition'));
}

type Changes = Map<string, Partial<Task>>;

/**
 * The position changes for inserting `task` at index `to` of `list` (which does not contain it): only the task
 * when every task of the list has a position and there is room between its neighbours, else the whole list numbered.
 */
function insertChanges(list: Task[], task: Task, to: number, column: PositionColumn): Changes {
  const at = Math.max(0, Math.min(Math.trunc(to), list.length));
  if (list.length > 0 && list.every((t) => t[column] != null)) {
    const before = at > 0 ? (list[at - 1]?.[column] ?? null) : null;
    const after = at < list.length ? (list[at]?.[column] ?? null) : null;
    const position = positionBetween(before, after);
    if (!positionTooClose(position, before, after)) return new Map([[task.id, { [column]: position }]]);
  }
  const ordered = [...list];
  ordered.splice(at, 0, task);
  return new Map(ordered.flatMap((t, i) => (t[column] === i ? [] : [[t.id, { [column]: i }] as const])));
}

/** One update per task for the merged changes, plus `own` for the task `id`. */
function changeWrites(db: Db, clock: Clock, id: string, own: Partial<Task>, ...changes: Changes[]) {
  const merged: Changes = new Map([[id, {}]]);
  for (const map of changes) for (const [taskId, fields] of map) merged.set(taskId, { ...merged.get(taskId), ...fields });
  merged.set(id, { ...merged.get(id), ...own });
  return [...merged].map(([taskId, fields]) => db.update(tasks).set({ ...updateFields(clock), ...fields }).where(eq(tasks.id, taskId)));
}

/**
 * Makes an open task of a project that is not a next step a next step and puts it at index `toIndex` of Home's To do.
 * In a project list with a manual order it goes to the end of the next steps. One batch.
 */
export async function moveIntoTodo(db: Db, clock: Clock, id: string, toIndex: number): Promise<void> {
  const task = await loadTask(db, id);
  if (!task || !task.projectId || task.status !== 'open' || task.isNextStep) return;
  const [todo, list] = await Promise.all([listTodoTasks(db), listOpenTasksOfProject(db, task.projectId)]);
  const home = insertChanges(
    todo.filter((t) => t.id !== id),
    task,
    toIndex,
    'homePosition',
  );
  const rest = list.filter((t) => t.id !== id);
  const project = hasManualOrder(list) ? insertChanges(rest, task, rest.filter((t) => t.isNextStep).length, 'sortOrder') : new Map();
  await runBatch(db, changeWrites(db, clock, id, { isNextStep: true }, project, home));
}

/**
 * Takes a next step of a project out of Home's To do: it is no longer a next step, loses its To do position and is
 * put at index `toIndex` among the project's other open tasks (numbering the project list on its first move). One batch.
 */
export async function moveOutOfTodo(db: Db, clock: Clock, id: string, toIndex: number): Promise<void> {
  const task = await loadTask(db, id);
  if (!task || !task.projectId || task.status !== 'open' || !task.isNextStep) return;
  const rest = (await listOpenTasksOfProject(db, task.projectId)).filter((t) => t.id !== id);
  const steps = rest.filter((t) => t.isNextStep).length;
  const others = rest.length - steps;
  const at = steps + Math.max(0, Math.min(Math.trunc(toIndex), others));
  const project = insertChanges(rest, task, at, 'sortOrder');
  await runBatch(db, changeWrites(db, clock, id, { isNextStep: false, homePosition: null }, project));
}
