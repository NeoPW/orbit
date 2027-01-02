import { daysUntil } from '../../core/dates/deadline.ts';
import type { Route } from '../../core/routing/routes.ts';
import type { EffectiveDeadline } from '../../features/projects/domain/projects.ts';

export interface AtlasGoal {
  id: string;
  title: string;
  color: string;
  endDate: string | null;
  /** 0 to 1; null without measures. */
  progress: number | null;
  /** Open tasks of the goal itself, outside its projects. */
  openTasks: number;
}

export interface AtlasProject {
  id: string;
  title: string;
  color: string;
  goalId: string | null;
  /** False in the backlog or while paused. */
  active: boolean;
  deadline: EffectiveDeadline | null;
  openTasks: number;
}

export interface AtlasData {
  /** In display order. */
  goals: AtlasGoal[];
  /** In display order. */
  projects: AtlasProject[];
  /** The task whose page is open. */
  task: { id: string; projectId: string | null; goalId: string | null } | null;
}

/** A deadline worth a word on the map. */
export interface Hint {
  label: string;
  tone: 'overdue' | 'soon';
  days: number;
}

export interface AtlasItem {
  key: string;
  kind: 'goal' | 'project' | 'backlog';
  /** Where it leads; null for the backlog, which only opens and closes. */
  route: Route | null;
  title: string;
  color: string | null;
  progress: number | null;
  /** What to show as count; null for none. */
  count: number | null;
  hint: Hint | null;
  /** Null when it has nothing below it. */
  expanded: boolean | null;
  /** All projects below it, also while collapsed. */
  children: AtlasItem[];
}

export interface Atlas {
  goals: AtlasItem[];
  /** Active projects that serve no active goal. */
  loose: AtlasItem[];
  backlog: AtlasItem | null;
}

export const BACKLOG = 'backlog';

/** Overdue, or within the lead time; null for a deadline that can wait. */
export function deadlineHint(date: string | null | undefined, today: string, leadDays: number): Hint | null {
  if (!date) return null;
  const days = daysUntil(date, today);
  if (days < 0) return { label: 'Overdue', tone: 'overdue', days };
  if (days > Math.max(1, leadDays)) return null;
  return { label: days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days} days`, tone: 'soon', days };
}

function mostUrgent(hints: (Hint | null)[]): Hint | null {
  return hints.reduce((best, hint) => (hint && (!best || hint.days < best.days) ? hint : best), null);
}

/**
 * Goals with their active projects, then active projects without an active goal, then the backlog (with paused projects).
 * `toggled` holds the keys that are not in their usual state: a collapsed goal, the opened backlog.
 * A collapsed goal speaks for what it hides: all open tasks below it and the most urgent deadline.
 */
export function buildAtlas(data: AtlasData, toggled: ReadonlySet<string>, today: string, leadDays: number): Atlas {
  // Below its goal, a deadline taken from that goal would only repeat what the goal says.
  const item = (project: AtlasProject, underGoal: boolean): AtlasItem => ({
    key: `project:${project.id}`,
    kind: 'project',
    route: { name: 'project', id: project.id },
    title: project.title,
    color: project.color,
    progress: null,
    count: project.openTasks || null,
    hint: underGoal && project.deadline?.inherited ? null : deadlineHint(project.deadline?.date, today, leadDays),
    expanded: null,
    children: [],
  });
  const active = data.projects.filter((p) => p.active);
  const goalIds = new Set(data.goals.map((g) => g.id));
  const resting = data.projects.filter((p) => !p.active);

  return {
    goals: data.goals.map((goal) => {
      const own = active.filter((p) => p.goalId === goal.id);
      const children = own.map((p) => item(p, true));
      const key = `goal:${goal.id}`;
      const expanded = children.length > 0 ? !toggled.has(key) : null;
      const hint = deadlineHint(goal.endDate, today, leadDays);
      return {
        key,
        kind: 'goal',
        route: { name: 'goal', id: goal.id },
        title: goal.title,
        color: goal.color,
        progress: goal.progress,
        count: expanded ? null : goal.openTasks + own.reduce((sum, p) => sum + p.openTasks, 0) || null,
        hint: expanded ? hint : mostUrgent([hint, ...children.map((c) => c.hint)]),
        expanded,
        children,
      };
    }),
    loose: active.filter((p) => !p.goalId || !goalIds.has(p.goalId)).map((p) => item(p, false)),
    backlog:
      resting.length === 0
        ? null
        : {
            key: BACKLOG,
            kind: 'backlog',
            route: null,
            title: 'Backlog',
            color: null,
            progress: null,
            count: resting.length,
            hint: null,
            expanded: toggled.has(BACKLOG),
            // A project that rests has no hurry.
            children: resting.map((p) => ({ ...item(p, false), hint: null })),
          },
  };
}

export interface Row {
  item: AtlasItem;
  parent: AtlasItem | null;
}

/** The rows on screen from top to bottom. */
export function visibleRows(atlas: Atlas): Row[] {
  return [...atlas.goals, ...atlas.loose, ...(atlas.backlog ? [atlas.backlog] : [])].flatMap((item) => [
    { item, parent: null },
    ...(item.expanded ? item.children.map((child) => ({ item: child, parent: item })) : []),
  ]);
}

/** The place on the map of a page: its goal or project; for a task the project, else the goal, it belongs to. */
export function placeOf(route: Route, task: AtlasData['task']): string | null {
  if (route.name === 'goal' || route.name === 'project') return `${route.name}:${route.id}`;
  if (route.name !== 'task' || task?.id !== route.id) return null;
  if (task.projectId) return `project:${task.projectId}`;
  return task.goalId ? `goal:${task.goalId}` : null;
}

export type TreeMove = { focus: string } | { toggle: string } | null;

/** What a key does in the tree (the ARIA tree pattern); undefined for a key the tree does not use. */
export function treeKey(key: string, rows: Row[], from: string): TreeMove | undefined {
  const index = rows.findIndex((row) => row.item.key === from);
  const row = rows[index];
  if (!row) return undefined;
  const focus = (target: Row | undefined): TreeMove => (target ? { focus: target.item.key } : null);
  switch (key) {
    case 'ArrowDown':
      return focus(rows[index + 1]);
    case 'ArrowUp':
      return focus(rows[index - 1]);
    case 'Home':
      return focus(rows[0]);
    case 'End':
      return focus(rows.at(-1));
    case 'ArrowRight':
      if (row.item.expanded === false) return { toggle: from };
      return row.item.expanded ? focus(rows[index + 1]) : null;
    case 'ArrowLeft':
      if (row.item.expanded) return { toggle: from };
      return row.parent ? { focus: row.parent.key } : null;
    default:
      return undefined;
  }
}

/** One sentence for the tooltip and the screen reader: "Portfolio site, 2 open tasks, deadline in 3 days". */
export function describe({ kind, title, progress, count, hint }: AtlasItem): string {
  const parts = [title];
  if (progress !== null) parts.push(`${Math.round(progress * 100)} %`);
  if (count !== null) parts.push(kind === 'backlog' ? `${count} ${count === 1 ? 'project' : 'projects'}` : `${count} open ${count === 1 ? 'task' : 'tasks'}`);
  if (hint) parts.push(hint.tone === 'overdue' ? 'overdue' : `deadline ${hint.days > 1 ? `in ${hint.label}` : hint.label.toLowerCase()}`);
  return parts.join(', ');
}
