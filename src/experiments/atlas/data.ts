import { and, count, eq } from 'drizzle-orm';
import type { Db } from '../../core/db/drizzle.ts';
import { notDeleted } from '../../core/db/records.ts';
import { tasks } from '../../core/db/schema.ts';
import { goalColor } from '../../core/ui/colors.ts';
import { listActiveGoals } from '../../features/goals/data/goals-repository.ts';
import { goalProgress, measureProgress } from '../../features/goals/domain/goals.ts';
import { listProjectsByStatus } from '../../features/projects/data/projects-repository.ts';
import { sortViewsForPlan } from '../../features/projects/domain/projects.ts';
import type { AtlasData } from './tree.ts';

/** Everything on the map, goals and projects in Plan order. `taskId` is the task whose page is open, to find its place. */
export async function loadAtlas(db: Db, taskId: string | null): Promise<AtlasData> {
  const [goals, views, open, taskRows] = await Promise.all([
    listActiveGoals(db),
    listProjectsByStatus(db, 'active', 'backlog', 'paused'),
    db
      .select({ projectId: tasks.projectId, goalId: tasks.goalId, n: count() })
      .from(tasks)
      .where(and(eq(tasks.status, 'open'), notDeleted(tasks)))
      .groupBy(tasks.projectId, tasks.goalId),
    taskId ? db.select({ id: tasks.id, projectId: tasks.projectId, goalId: tasks.goalId }).from(tasks).where(eq(tasks.id, taskId)) : [],
  ]);
  const sum = (rows: typeof open) => rows.reduce((total, row) => total + row.n, 0);
  return {
    goals: goals.map(({ goal, index, measures }) => ({
      id: goal.id,
      title: goal.title,
      color: goalColor(goal, index),
      endDate: goal.endDate,
      progress: goalProgress(measures.map((m) => measureProgress(m, m.checkIns))),
      // Its own tasks only: a task of a project counts there.
      openTasks: sum(open.filter((row) => row.goalId === goal.id && row.projectId === null)),
    })),
    projects: sortViewsForPlan(views).map(({ project, color, deadline }) => ({
      id: project.id,
      title: project.title,
      color,
      goalId: project.goalId,
      active: project.status === 'active',
      deadline,
      openTasks: sum(open.filter((row) => row.projectId === project.id)),
    })),
    task: taskRows[0] ?? null,
  };
}
