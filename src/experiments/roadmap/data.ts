import { localToday } from '../../core/dates/deadline.ts';
import type { Db } from '../../core/db/drizzle.ts';
import { goalColor } from '../../core/ui/colors.ts';
import { listActiveGoals, type GoalWithMeasures } from '../../features/goals/data/goals-repository.ts';
import { goalProgress, measureProgress } from '../../features/goals/domain/goals.ts';
import { withoutActiveGoal } from '../../features/plan/domain/plan.ts';
import { listProjectsByStatus, type ProjectView } from '../../features/projects/data/projects-repository.ts';
import { sortViewsForPlan } from '../../features/projects/domain/projects.ts';
import { listOpenTasks, type Task, type TaskView } from '../../features/tasks/data/tasks-repository.ts';
import { sortOpenTasks } from '../../features/tasks/domain/tasks.ts';
import { toDay, type Span } from './roadmap.ts';

export interface GoalItem {
  kind: 'goal';
  id: string;
  title: string;
  color: string;
  data: GoalWithMeasures;
  /** Null without measures. */
  progress: number | null;
  span: Span | null;
  tasks: Task[];
}

export interface ProjectItem {
  kind: 'project';
  id: string;
  title: string;
  color: string;
  view: ProjectView;
  /** From the day it was added to its deadline (own or the goal's). */
  span: Span | null;
  tasks: Task[];
}

export type Item = GoalItem | ProjectItem;

export interface Lane {
  /** The goal, or null for the projects without an active one. */
  goal: GoalItem | null;
  projects: ProjectItem[];
}

export interface RoadmapData {
  lanes: Lane[];
  /** Dated open tasks that belong to nothing shown in the lanes. */
  otherTasks: TaskView[];
  undated: { items: Item[]; tasks: TaskView[] };
}

function projectSpan({ project, deadline }: ProjectView): Span | null {
  if (!deadline) return null;
  const end = toDay(deadline.date) + 1;
  return { start: Math.min(toDay(localToday(new Date(project.createdAt))), end - 1), end };
}

const hasDate = (item: Item) => item.span !== null || item.tasks.some((t) => t.dueDate);

export async function loadRoadmap(db: Db): Promise<RoadmapData> {
  const [goals, views, tasks] = await Promise.all([listActiveGoals(db), listProjectsByStatus(db, 'active'), listOpenTasks(db)]);
  const open = (belongs: (task: Task) => boolean, nextStepsFirst = false) =>
    sortOpenTasks(
      tasks.map((t) => t.task).filter(belongs),
      { nextStepsFirst },
    );

  const toProject = (view: ProjectView): ProjectItem => ({
    kind: 'project',
    id: view.project.id,
    title: view.project.title,
    color: view.color,
    view,
    span: projectSpan(view),
    tasks: open((t) => t.projectId === view.project.id, true),
  });
  const toGoal = (data: GoalWithMeasures): GoalItem => {
    const { goal, index, measures } = data;
    return {
      kind: 'goal',
      id: goal.id,
      title: goal.title,
      color: goalColor(goal, index),
      data,
      progress: goalProgress(measures.map((m) => measureProgress(m, m.checkIns))),
      span: goal.startDate && goal.endDate && goal.endDate >= goal.startDate ? { start: toDay(goal.startDate), end: toDay(goal.endDate) + 1 } : null,
      tasks: open((t) => t.goalId === goal.id),
    };
  };

  const lanes: Lane[] = goals.map((data) => ({
    goal: toGoal(data),
    projects: sortViewsForPlan(views.filter((v) => v.project.goalId === data.goal.id)).map(toProject),
  }));
  const loose = sortViewsForPlan(withoutActiveGoal(views)).map(toProject);
  lanes.push({ goal: null, projects: loose.filter(hasDate) });

  const goalIds = new Set(goals.map((g) => g.goal.id));
  const projectIds = new Set(views.map((v) => v.project.id));
  const inLane = ({ task }: TaskView) => (task.projectId ? projectIds.has(task.projectId) : task.goalId ? goalIds.has(task.goalId) : false);
  return {
    lanes: lanes.filter((lane) => lane.goal || lane.projects.length > 0),
    otherTasks: tasks.filter((t) => t.task.dueDate && !inLane(t)),
    undated: {
      items: [...lanes.flatMap((lane) => (lane.goal ? [lane.goal, ...lane.projects] : [])), ...loose].filter((item) => !hasDate(item)),
      // Tasks of a project in the backlog stay with it in the list.
      tasks: tasks.filter((t) => !t.task.dueDate && (inLane(t) || (!t.task.projectId && !t.task.goalId))),
    },
  };
}
