import { and, eq } from 'drizzle-orm';
import type { Db } from '../../../core/db/drizzle.ts';
import { notDeleted, type Clock } from '../../../core/db/records.ts';
import { projects, tasks } from '../../../core/db/schema.ts';
import { listOpenTasksOfProject, type Task } from '../../tasks/data/tasks-repository.ts';
import { promptAfterStop } from '../domain/timer.ts';
import type { Timer } from './timer-repository.ts';

/**
 * Whether completing this session will leave the task's project without a next step, known before it is completed
 * (`nextStepPromptAfterStop` answers afterwards). Returns the project's other open tasks to pick from, or null.
 */
export async function nextStepBeforeStop(db: Db, clock: Clock, timer: Timer): Promise<{ candidates: Task[] } | null> {
  if (!timer.taskId) return null;
  const [task] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, timer.taskId), notDeleted(tasks)));
  if (!task?.projectId) return null;
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, task.projectId), notDeleted(projects)));
  if (!project) return null;
  const candidates = (await listOpenTasksOfProject(db, project.id)).filter((t) => t.id !== task.id);
  const ask = promptAfterStop({
    // As it will be once the session is completed: an open task is done now.
    task: { status: 'done', completedAt: task.status === 'open' ? clock().toISOString() : task.completedAt, projectId: task.projectId },
    projectActive: project.status === 'active',
    openNextSteps: candidates.filter((t) => t.isNextStep).length,
    startedAt: timer.startedAt,
  });
  return ask ? { candidates } : null;
}
