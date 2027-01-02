import { localToday } from '../../../core/dates/deadline.ts';

/** "45 min", "2 h" or "1 h 30 min". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Minutes of the entries that have a duration; entries without one (checks, completions) count 0. */
export function totalMinutes(entries: { durationMinutes: number | null }[]): number {
  return entries.reduce((sum, entry) => sum + (entry.durationMinutes ?? 0), 0);
}

/** "1 h 15 min" for the total time worked, or "No time logged". */
export function formatTotal(minutes: number): string {
  return minutes > 0 ? formatDuration(minutes) : 'No time logged';
}

/** Work over midnight (an end earlier than the start) is at most this long; anything longer is taken for a mistake. */
const MAX_OVER_MIDNIGHT_MINUTES = 12 * 60;

export type WorkTimeField = 'day' | 'start' | 'end';

/** When work was: both times with its minutes, or one time alone (no duration). */
export type WorkTimeResult =
  | { ok: true; start: Date | null; end: Date | null; minutes: number | null }
  | { ok: false; field: WorkTimeField; error: string };

/** `HH:mm` of the local clock. */
export function clockText(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** The instant of `time` (`HH:mm`) on the local `day` (`yyyy-mm-dd`), `plusDays` later. */
function instant(day: string, time: string, plusDays = 0): Date {
  const [y = 0, m = 1, d = 1] = day.split('-').map(Number);
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return new Date(y, m - 1, d + plusDays, hours, minutes);
}

/**
 * Reads the start and end (`HH:mm` or null) of work on `day`, the day it started. An end earlier than the start is
 * work over midnight. With `mayStartDayBefore`, a start still to come today then means the evening before.
 */
export function readWorkTime(
  { day, start, end, mayStartDayBefore = false }: { day: string; start: string | null; end: string | null; mayStartDayBefore?: boolean },
  now: Date,
): WorkTimeResult {
  if (day > localToday(now)) return { ok: false, field: 'day', error: 'The day is in the future' };
  const from = start === null ? null : instant(day, start);
  const to = end === null ? null : instant(day, end);
  const startsLater = { ok: false, field: 'start', error: 'The start is in the future' } as const;
  const endsLater = { ok: false, field: 'end', error: 'The end is in the future' } as const;
  if (!from || !to || !start || !end) {
    if (from && from > now) return startsLater;
    if (to && to > now) return endsLater;
    return { ok: true, start: from, end: to, minutes: null };
  }
  const result = (s: Date, e: Date): WorkTimeResult => ({ ok: true, start: s, end: e, minutes: Math.round((e.getTime() - s.getTime()) / 60000) });
  if (from.getTime() === to.getTime()) return { ok: false, field: 'end', error: 'Start and end are the same' };
  if (from < to) {
    if (from > now) return startsLater;
    return to > now ? endsLater : result(from, to);
  }
  const nextDay = instant(day, end, 1);
  if (nextDay.getTime() - from.getTime() > MAX_OVER_MIDNIGHT_MINUTES * 60000) return { ok: false, field: 'end', error: 'The end is before the start' };
  if (from > now) return mayStartDayBefore && to <= now ? result(instant(day, start, -1), to) : startsLater;
  return nextDay > now ? endsLater : result(from, nextDay);
}

/**
 * The time an entry stores: a timer or workout entry its start, any other entry its end, as the timeline reads it
 * (`blockTimes`). Without a duration it is the one time there is; null without any.
 */
export function storedTime(source: string, time: { start: Date | null; end: Date | null }): Date | null {
  const storesStart = source === 'timer' || source === 'workout';
  return storesStart ? (time.start ?? time.end) : (time.end ?? time.start);
}

/** Items with log entries first, newest entry first, then the rest by title. `lastLogged` maps item id to its latest `occurred_at`. */
export function recentFirst<T extends { id: string; title: string }>(items: readonly T[], lastLogged: ReadonlyMap<string, string>): T[] {
  return [...items].sort((a, b) => {
    const la = lastLogged.get(a.id);
    const lb = lastLogged.get(b.id);
    if (la && lb) return la < lb ? 1 : la > lb ? -1 : a.title.localeCompare(b.title);
    if (la) return -1;
    if (lb) return 1;
    return a.title.localeCompare(b.title);
  });
}

/** Latest `occurred_at` per target id, for `recentFirst`. */
export function lastLoggedBy<K extends string>(
  entries: readonly ({ occurredAt: string } & Record<K, string | null>)[],
  key: K,
): Map<string, string> {
  const map = new Map<string, string>();
  for (const e of entries) {
    const id = e[key];
    if (id !== null && (map.get(id) ?? '') < e.occurredAt) map.set(id, e.occurredAt);
  }
  return map;
}

export interface GoalWorkEntry {
  projectId: string | null;
  goalId: string | null;
  taskId: string | null;
  occurredAt: string;
  durationMinutes: number | null;
}

export interface WorkLinks {
  /** Current goal of each project (null or missing when none). */
  projectGoals: ReadonlyMap<string, string | null>;
  /** Current project and goal of each task. */
  tasks: ReadonlyMap<string, { projectId: string | null; goalId: string | null }>;
}

export interface WorkTotals {
  count: number;
  minutes: number;
}

export interface GoalWork<E> {
  /** The goal's entries, newest first. */
  entries: E[];
  week: WorkTotals;
  total: WorkTotals;
}

/** Whether the entry is work on the goal, by the current links of its project and task. */
export function isWorkOnGoal(entry: GoalWorkEntry, goalId: string, links: WorkLinks): boolean {
  if (entry.goalId === goalId) return true;
  if (entry.projectId && links.projectGoals.get(entry.projectId) === goalId) return true;
  if (entry.taskId) {
    const task = links.tasks.get(entry.taskId);
    if (task?.goalId === goalId) return true;
    if (task?.projectId && links.projectGoals.get(task.projectId) === goalId) return true;
  }
  return false;
}

/** Work on a goal: its entries, newest first, with totals for the week (`from` inclusive, `to` exclusive, ISO instants) and overall. */
export function workOnGoal<E extends GoalWorkEntry>(
  entries: readonly E[],
  goalId: string,
  links: WorkLinks,
  week: { from: string; to: string },
): GoalWork<E> {
  const mine = entries
    .filter((e) => isWorkOnGoal(e, goalId, links))
    .sort((a, b) => (a.occurredAt < b.occurredAt ? 1 : a.occurredAt > b.occurredAt ? -1 : 0));
  const sum = (list: E[]): WorkTotals => ({
    count: list.length,
    minutes: list.reduce((s, e) => s + (e.durationMinutes ?? 0), 0),
  });
  return {
    entries: mine,
    week: sum(mine.filter((e) => e.occurredAt >= week.from && e.occurredAt < week.to)),
    total: sum(mine),
  };
}
