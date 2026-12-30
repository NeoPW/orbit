import type { Db } from '../../../core/db/drizzle.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { goalColor } from '../../../core/ui/colors.ts';
import type { SelectOption } from '../../../core/ui/components/Select.tsx';
import type { Suggestion } from '../../../core/ui/components/SuggestionField.tsx';
import { matchProjects, parseQuickStart } from '../../timer/domain/quick-start.ts';
import { getGoal, listActiveGoals } from '../../goals/data/goals-repository.ts';
import { getProject, listProjectsByStatus } from '../../projects/data/projects-repository.ts';

// What a task can be assigned to, shared by the task form and the phone's quick add.

/** Active projects and goals plus the task's current ones, which may no longer be active. */
async function loadOptions(db: Db, projectId: string | null, goalId: string | null) {
  const [activeProjects, activeGoals, currentProject, currentGoal] = await Promise.all([
    listProjectsByStatus(db, 'active'),
    listActiveGoals(db),
    projectId ? getProject(db, projectId) : undefined,
    goalId ? getGoal(db, goalId) : undefined,
  ]);
  const projects: SelectOption[] = activeProjects.map((v) => ({
    value: `project:${v.project.id}`,
    label: v.project.title,
    color: v.color,
  }));
  if (currentProject && !activeProjects.some((v) => v.project.id === currentProject.project.id)) {
    projects.push({
      value: `project:${currentProject.project.id}`,
      label: currentProject.project.title,
      color: currentProject.color,
    });
  }
  const goals: SelectOption[] = activeGoals.map((g, index) => ({
    value: `goal:${g.goal.id}`,
    label: g.goal.title,
    color: goalColor(g.goal, index),
  }));
  if (currentGoal && !activeGoals.some((g) => g.goal.id === currentGoal.goal.id)) {
    goals.push({
      value: `goal:${currentGoal.goal.id}`,
      label: currentGoal.goal.title,
      color: goalColor(currentGoal.goal, goals.length),
    });
  }
  const active = activeProjects.map((v) => ({ id: v.project.id, title: v.project.title, color: v.color }));
  return { projects, goals, active };
}

/** The assignment choices; undefined while loading. */
export function useTaskOptions(projectId: string | null, goalId: string | null) {
  return useLiveQuery((database) => loadOptions(database, projectId, goalId), [projectId, goalId]);
}

/** A new task's title can name a project after `#`: suggest the active ones, as the focus panel does. */
export function projectSuggestions(
  title: string,
  active: { id: string; title: string; color: string }[],
  pick: (projectId: string, title: string) => void,
): Suggestion[] {
  const parsed = parseQuickStart(title);
  if (!parsed.hasHash) return [];
  const matches = parsed.projectQuery === null ? active.slice(0, 8) : matchProjects(parsed.projectQuery, active);
  return matches.map((p) => ({ key: p.id, label: p.title, color: p.color, choose: () => pick(p.id, parsed.title) }));
}
