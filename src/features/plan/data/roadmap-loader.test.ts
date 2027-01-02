import { describe, expect, it } from 'vitest';
import { createFields } from '../../../core/db/records.ts';
import { goals, projects } from '../../../core/db/schema.ts';
import { openTestDatabase } from '../../../core/db/testing.ts';
import { createTask } from '../../tasks/data/tasks-repository.ts';
import { toDay } from '../domain/roadmap.ts';
import { loadRoadmap } from './roadmap-loader.ts';

const clock = () => new Date(2026, 9, 14, 9, 0);
type Db = Awaited<ReturnType<typeof openTestDatabase>>['db'];

async function addGoal(db: Db, extra: Partial<typeof goals.$inferInsert> = {}) {
  const fields = createFields(clock);
  await db.insert(goals).values({ ...fields, title: 'Goal', ...extra });
  return fields.id;
}
async function addProject(db: Db, title: string, extra: Partial<typeof projects.$inferInsert> = {}) {
  const fields = createFields(clock);
  await db.insert(projects).values({ ...fields, title, ...extra });
  return fields.id;
}
const addTask = (db: Db, title: string, extra: { dueDate?: string; projectId?: string } = {}) =>
  createTask(db, clock, { title, notes: '', dueDate: extra.dueDate ?? null, projectId: extra.projectId ?? null, goalId: null });

describe('loadRoadmap', () => {
  it("ends a project without a deadline with its goal, from the day it was added", async () => {
    const { db } = await openTestDatabase();
    const goalId = await addGoal(db, { startDate: '2026-10-01', endDate: '2026-12-31' });
    await addProject(db, 'Thesis', { goalId });
    const [lane] = (await loadRoadmap(db)).lanes;
    expect(lane?.projects[0]?.view.deadline).toEqual({ date: '2026-12-31', inherited: true });
    expect(lane?.projects[0]?.span).toEqual({ start: toDay('2026-10-14'), end: toDay('2027-01-01') });
  });

  it('puts what has no date aside, but not a project with a dated task', async () => {
    const { db } = await openTestDatabase();
    const dated = await addProject(db, 'Has a dated task');
    await addTask(db, 'Due', { projectId: dated, dueDate: '2026-10-20' });
    await addProject(db, 'Undated');
    await addTask(db, 'Tax return');
    const { lanes, undated } = await loadRoadmap(db);
    expect(lanes.map((l) => [l.goal, l.projects.map((p) => p.title)])).toEqual([[null, ['Has a dated task']]]);
    expect(undated.items.map((i) => i.title)).toEqual(['Undated']);
    expect(undated.tasks.map((t) => t.task.title)).toEqual(['Tax return']);
  });

  it('leaves the tasks of a backlog project in the list, unless they are due', async () => {
    const { db } = await openTestDatabase();
    const later = await addProject(db, 'Later', { status: 'backlog' });
    await addTask(db, 'Someday', { projectId: later });
    await addTask(db, 'Soon', { projectId: later, dueDate: '2026-10-20' });
    const { lanes, otherTasks, undated } = await loadRoadmap(db);
    expect(lanes).toEqual([]);
    expect(otherTasks.map((t) => t.task.title)).toEqual(['Soon']);
    expect(undated).toEqual({ items: [], tasks: [] });
  });
});
