import { describe, expect, it } from 'vitest';
import { createFields } from '../../core/db/records.ts';
import { goals, projects, tasks } from '../../core/db/schema.ts';
import { openTestDatabase } from '../../core/db/testing.ts';
import { loadAtlas } from './data.ts';
import { DEFAULT_WIDTH, parsePrefs } from './prefs.ts';
import { buildAtlas, deadlineHint, describe as sentence, placeOf, treeKey, visibleRows, type AtlasData, type AtlasProject } from './tree.ts';

const TODAY = '2026-10-05';

const project = (id: string, extra: Partial<AtlasProject> = {}): AtlasProject => ({
  id, title: id, color: 'red', goalId: null, active: true, deadline: null, openTasks: 0, ...extra,
});
const data: AtlasData = {
  goals: [
    { id: 'g', title: 'Goal', color: 'blue', endDate: '2026-10-10', progress: 0.5, openTasks: 1 },
    { id: 'bare', title: 'Bare', color: 'green', endDate: null, progress: null, openTasks: 0 },
  ],
  projects: [
    project('late', { goalId: 'g', openTasks: 3, deadline: { date: '2026-10-04', inherited: false } }),
    project('inherits', { goalId: 'g', deadline: { date: '2026-10-10', inherited: true } }),
    project('orphan', { goalId: 'finished', openTasks: 1, deadline: { date: '2026-10-06', inherited: true } }),
    project('loose'),
    project('paused', { goalId: 'g', active: false, deadline: { date: '2026-10-01', inherited: false } }),
  ],
  task: { id: 't', projectId: null, goalId: 'g' },
};
const build = (...toggled: string[]) => buildAtlas(data, new Set(toggled), TODAY, 7);
const keys = (...toggled: string[]) => visibleRows(build(...toggled)).map((row) => row.item.key);

describe('atlas tree', () => {
  it('groups projects below active goals, then without one, then the closed backlog', () => {
    expect(keys()).toEqual(['goal:g', 'project:late', 'project:inherits', 'goal:bare', 'project:orphan', 'project:loose', 'backlog']);
    expect(keys('goal:g', 'backlog')).toEqual(['goal:g', 'goal:bare', 'project:orphan', 'project:loose', 'backlog', 'project:paused']);
    expect(build().goals[1]?.expanded).toBeNull();
  });

  it('lets a collapsed goal speak for its projects, and does not repeat its deadline below it', () => {
    const [open] = build().goals;
    expect([open?.count, open?.hint?.label]).toEqual([null, '5 days']);
    expect(open?.children.map((c) => c.hint?.label)).toEqual(['Overdue', undefined]);
    const [closed] = build('goal:g').goals;
    expect([closed?.count, closed?.hint?.label]).toEqual([4, 'Overdue']);
    expect(build().loose[0]?.hint?.label).toBe('Tomorrow');
  });

  it('hints only at deadlines that are overdue or within the lead time', () => {
    expect(deadlineHint('2026-10-13', TODAY, 7)).toBeNull();
    expect(deadlineHint('2026-10-12', TODAY, 7)?.label).toBe('7 days');
    expect(deadlineHint(TODAY, TODAY, 7)?.label).toBe('Today');
    expect(deadlineHint(null, TODAY, 7)).toBeNull();
  });

  it('finds the place of a page', () => {
    expect(placeOf({ name: 'project', id: 'late' }, null)).toBe('project:late');
    expect(placeOf({ name: 'task', id: 't' }, data.task)).toBe('goal:g');
    expect(placeOf({ name: 'task', id: 'other' }, data.task)).toBeNull();
    expect(placeOf({ name: 'plan' }, data.task)).toBeNull();
  });

  it('follows the keys of a tree', () => {
    const rows = visibleRows(build());
    const closed = visibleRows(build('goal:g'));
    expect(treeKey('ArrowDown', rows, 'goal:g')).toEqual({ focus: 'project:late' });
    expect(treeKey('ArrowUp', rows, 'goal:g')).toBeNull();
    expect(treeKey('End', rows, 'goal:g')).toEqual({ focus: 'backlog' });
    expect(treeKey('ArrowLeft', rows, 'project:late')).toEqual({ focus: 'goal:g' });
    expect(treeKey('ArrowLeft', rows, 'goal:g')).toEqual({ toggle: 'goal:g' });
    expect(treeKey('ArrowLeft', closed, 'goal:g')).toBeNull();
    expect(treeKey('ArrowRight', closed, 'goal:g')).toEqual({ toggle: 'goal:g' });
    expect(treeKey('ArrowRight', rows, 'goal:g')).toEqual({ focus: 'project:late' });
    expect(treeKey('x', rows, 'goal:g')).toBeUndefined();
  });

  it('describes an item in one sentence', () => {
    expect(sentence(build('goal:g').goals[0]!)).toBe('Goal, 50 %, 4 open tasks, overdue');
    expect(sentence(build().loose[0]!)).toBe('orphan, 1 open task, deadline tomorrow');
    expect(sentence(build().backlog!)).toBe('Backlog, 1 project');
  });
});

describe('atlas data', () => {
  it('counts the open tasks of projects and goals', async () => {
    const { db } = await openTestDatabase();
    const fields = () => createFields(() => new Date('2026-10-05T09:00:00Z'));
    const goal = { ...fields(), title: 'Goal' };
    const own = { ...fields(), title: 'Project', goalId: goal.id };
    const task = { ...fields(), title: 'Of the goal', goalId: goal.id };
    await db.insert(goals).values(goal);
    await db.insert(projects).values([own, { ...fields(), title: 'Completed', status: 'completed' }]);
    await db.insert(tasks).values([
      task,
      { ...fields(), title: 'a', projectId: own.id },
      { ...fields(), title: 'b', projectId: own.id },
      { ...fields(), title: 'done', projectId: own.id, status: 'done' },
    ]);
    const atlas = await loadAtlas(db, task.id);
    expect(atlas.goals.map((g) => [g.title, g.openTasks, g.progress])).toEqual([['Goal', 1, null]]);
    expect(atlas.projects.map((p) => [p.title, p.openTasks])).toEqual([['Project', 2]]);
    expect(atlas.task).toEqual({ id: task.id, projectId: null, goalId: goal.id });
  });
});

describe('atlas preferences', () => {
  it('falls back to the defaults and keeps the width in range', () => {
    const defaults = { width: DEFAULT_WIDTH, rail: false, toggled: [] };
    expect(parsePrefs(null)).toEqual(defaults);
    expect(parsePrefs('{broken')).toEqual(defaults);
    expect(parsePrefs('null')).toEqual(defaults);
    expect(parsePrefs('{"width":900,"rail":true,"toggled":["backlog",3]}')).toEqual({ width: 360, rail: true, toggled: ['backlog'] });
  });
});
