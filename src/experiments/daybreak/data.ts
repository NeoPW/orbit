import { addDays } from '../../core/dates/today.ts';
import type { Db } from '../../core/db/drizzle.ts';
import { listChecksSince } from '../../features/habits/data/habits-repository.ts';
import { loadTimeline, type TimelineItem } from '../../features/timeline/data/timeline-loader.ts';
import { localRange } from '../../features/timeline/domain/day-timeline.ts';

export interface DayWork {
  items: TimelineItem[];
  /** The log entries that are habit checks; the timeline itself does not tell them from other marks. */
  habitEntryIds: Set<string>;
}

/** The work logged on the local day `today`, with the running session. */
export async function loadDayWork(db: Db, today: string): Promise<DayWork> {
  const { from, to } = localRange(today, addDays(today, 1));
  const [items, checks] = await Promise.all([loadTimeline(db, from, to), listChecksSince(db, today)]);
  return { items, habitEntryIds: new Set(checks.flatMap((check) => check.logEntryId ?? [])) };
}
