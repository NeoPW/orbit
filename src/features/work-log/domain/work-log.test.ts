import { describe, expect, it } from 'vitest';
import {
  formatDuration,
  lastLoggedBy,
  readWorkTime,
  recentFirst,
  storedTime,
  workOnGoal,
  type GoalWorkEntry,
  type WorkLinks,
} from './work-log.ts';

describe('duration', () => {
  it('formats', () => {
    expect(formatDuration(90)).toBe('1 h 30 min');
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(120)).toBe('2 h');
  });
});

describe('recent first', () => {
  it('orders B (yesterday), A (last week), C (never)', () => {
    const items = [
      { id: 'a', title: 'A' },
      { id: 'b', title: 'B' },
      { id: 'c', title: 'C' },
    ];
    const last = new Map([
      ['a', '2026-10-29T10:00:00Z'],
      ['b', '2026-11-04T10:00:00Z'],
    ]);
    expect(recentFirst(items, last).map((i) => i.title)).toEqual(['B', 'A', 'C']);
  });
});

describe('start and end of work', () => {
  const TODAY = '2026-11-05';
  const on = (day: number, h: number, m: number) => new Date(2026, 10, day, h, m);
  const read = (start: string | null, end: string | null, over: { day?: string; now?: Date; mayStartDayBefore?: boolean } = {}) =>
    readWorkTime({ day: over.day ?? TODAY, start, end, mayStartDayBefore: over.mayStartDayBefore }, over.now ?? on(5, 15, 0));

  it('takes the minutes between start and end', () => {
    expect(read('13:00', '14:15')).toEqual({ ok: true, start: on(5, 13, 0), end: on(5, 14, 15), minutes: 75 });
    expect(read('14:15', '15:00')).toMatchObject({ minutes: 45 });
  });

  it('has no duration with one time only', () => {
    expect(read('13:00', null)).toEqual({ ok: true, start: on(5, 13, 0), end: null, minutes: null });
    expect(read(null, '13:00')).toEqual({ ok: true, start: null, end: on(5, 13, 0), minutes: null });
  });

  it('rejects an end before the start, the same time and times to come', () => {
    expect(read('14:00', '13:00')).toMatchObject({ field: 'end', error: 'The end is before the start' });
    expect(read('13:00', '13:00')).toMatchObject({ field: 'end', error: 'Start and end are the same' });
    expect(read('14:00', '16:00')).toMatchObject({ field: 'end', error: 'The end is in the future' });
    expect(read('16:00', null)).toMatchObject({ field: 'start', error: 'The start is in the future' });
    expect(read('16:00', '17:00')).toMatchObject({ field: 'start' });
    expect(read('13:00', '14:00', { day: '2026-11-06' })).toMatchObject({ field: 'day', error: 'The day is in the future' });
  });

  it('reads an earlier day', () => {
    expect(read('13:00', '16:30', { day: '2026-11-04' })).toMatchObject({ start: on(4, 13, 0), end: on(4, 16, 30), minutes: 210 });
  });

  it('ends work over midnight the day after', () => {
    expect(read('23:00', '00:30', { day: '2026-11-03' })).toEqual({ ok: true, start: on(3, 23, 0), end: on(4, 0, 30), minutes: 90 });
  });

  it("starts today's work over midnight the evening before, only where that is allowed", () => {
    const now = on(5, 0, 40);
    expect(read('23:00', '00:30', { now, mayStartDayBefore: true })).toEqual({ ok: true, start: on(4, 23, 0), end: on(5, 0, 30), minutes: 90 });
    expect(read('23:00', '00:30', { now })).toMatchObject({ field: 'start' });
    // Late in the evening it is an end still to come, not last night.
    expect(read('23:00', '00:30', { now: on(5, 23, 30), mayStartDayBefore: true })).toMatchObject({ field: 'end' });
  });

  it('stores a timer entry at its start and any other at its end', () => {
    const time = { start: on(5, 8, 30), end: on(5, 9, 45) };
    expect(storedTime('timer', time)).toEqual(time.start);
    expect(storedTime('manual', time)).toEqual(time.end);
    expect(storedTime('habit', { start: time.start, end: null })).toEqual(time.start);
    expect(storedTime('timer', { start: null, end: time.end })).toEqual(time.end);
    expect(storedTime('manual', { start: null, end: null })).toBeNull();
  });
});

describe('recently used within a project', () => {
  const at = (occurredAt: string, over: { taskId?: string; projectId?: string }) => ({
    taskId: null,
    projectId: null,
    occurredAt,
    ...over,
  });

  it("orders a project's tasks by their latest entry, then by title", () => {
    const tasks = [
      { id: 'a', title: 'Add figures' },
      { id: 'b', title: 'Check references' },
      { id: 'c', title: 'Draft intro' },
    ];
    const entries = [at('2026-11-04T10:00:00Z', { taskId: 'c' }), at('2026-11-01T10:00:00Z', { taskId: 'b' })];
    expect(recentFirst(tasks, lastLoggedBy(entries, 'taskId')).map((t) => t.title)).toEqual([
      'Draft intro',
      'Check references',
      'Add figures',
    ]);
  });

  it('counts the work on a task for its project', () => {
    const projects = [
      { id: 'A', title: 'A' },
      { id: 'B', title: 'B' },
    ];
    // Entries of a task carry their project id.
    const entries = [at('2026-10-28T10:00:00Z', { projectId: 'A' }), at('2026-11-04T10:00:00Z', { projectId: 'B', taskId: 't' })];
    expect(recentFirst(projects, lastLoggedBy(entries, 'projectId')).map((p) => p.id)).toEqual(['B', 'A']);
  });
});

describe('work on a goal', () => {
  const entry = (over: Partial<GoalWorkEntry>): GoalWorkEntry => ({
    projectId: null,
    goalId: null,
    taskId: null,
    occurredAt: '2026-11-03T10:00:00Z',
    durationMinutes: 30,
    ...over,
  });
  const week = { from: '2026-11-02T00:00:00Z', to: '2026-11-09T00:00:00Z' };
  const links = (over: Partial<WorkLinks> = {}): WorkLinks => ({
    projectGoals: new Map(),
    tasks: new Map(),
    ...over,
  });

  it('counts work through a project', () => {
    const l = links({ projectGoals: new Map([['p1', 'g1']]) });
    const result = workOnGoal([entry({ projectId: 'p1' }), entry({ projectId: 'p1' }), entry({ projectId: 'p2' })], 'g1', l, week);
    expect(result.week).toEqual({ count: 2, minutes: 60 });
  });

  it('counts work on an assigned task', () => {
    const l = links({
      tasks: new Map([['t1', { projectId: null, goalId: 'g1' }]]),
    });
    const result = workOnGoal([entry({ taskId: 't1', durationMinutes: 45 })], 'g1', l, week);
    expect(result.total).toEqual({ count: 1, minutes: 45 });
  });

  it('counts a task of a project of the goal', () => {
    const l = links({
      projectGoals: new Map([['p1', 'g1']]),
      tasks: new Map([['t1', { projectId: 'p1', goalId: null }]]),
    });
    expect(workOnGoal([entry({ taskId: 't1' })], 'g1', l, week).total.count).toBe(1);
  });

  it('counts a project linked later in the total, not in this week', () => {
    const entries = [1, 2, 3].map((i) => entry({ projectId: 'p1', occurredAt: `2026-10-1${i}T10:00:00Z` }));
    const result = workOnGoal(entries, 'g1', links({ projectGoals: new Map([['p1', 'g1']]) }), week);
    expect(result.total.count).toBe(3);
    expect(result.week.count).toBe(0);
    expect(result.entries[0]?.occurredAt).toBe('2026-10-13T10:00:00Z');
  });
});
