import type { Db } from '../../core/db/drizzle.ts';
import { listActiveHabitOptions, listActiveProjects, listTodo } from '../../features/home/data/home-queries.ts';
import { listOpenTasks } from '../../features/tasks/data/tasks-repository.ts';
import type { QuickProjectOption, QuickTaskOption } from '../../features/timer/ui/QuickStartField.tsx';

type Option = QuickTaskOption & { projectId: string | null };

export interface FocusOptions {
  /** The top of To do, to start with one click. */
  next: Option[];
  /** Open tasks and active habits, for the suggestions. */
  tasks: Option[];
  projects: QuickProjectOption[];
}

const NEXT = 4;

/** Everything a focus session can be started on from the dock. */
export async function loadFocusOptions(db: Db): Promise<FocusOptions> {
  const [todo, open, habits, projects] = await Promise.all([listTodo(db), listOpenTasks(db), listActiveHabitOptions(db), listActiveProjects(db)]);
  return {
    next: todo.slice(0, NEXT).map(({ task, projectTitle, projectColor }) => ({
      id: task.id,
      kind: 'task',
      title: task.title,
      projectId: task.projectId,
      projectTitle,
      projectColor,
    })),
    tasks: [
      ...open.map(({ task, projectTitle, projectColor }) => ({
        id: task.id,
        kind: 'task' as const,
        title: task.title,
        projectId: task.projectId,
        projectTitle,
        projectColor,
      })),
      ...habits.map((habit) => ({ ...habit, kind: 'habit' as const })),
    ],
    projects: projects.map(({ view }) => ({ id: view.project.id, title: view.project.title, color: view.color })),
  };
}
