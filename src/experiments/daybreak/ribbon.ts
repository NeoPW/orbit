import { axisFor, layoutDay, type TimeSpan } from '../../features/timeline/domain/day-timeline.ts';

/** Shorter blocks are drawn this long, so they can still be seen and clicked. */
const MIN_BLOCK_MINUTES = 8;
/** Smallest distance between two ticks, in percent of the line. */
const TICK_GAP = 1.8;

/** All positions are percent of the line's width. */
export interface Ribbon<T> {
  hours: { hour: number; left: number }[];
  now: number;
  blocks: { item: T; left: number; width: number; lane: number; lanes: number }[];
  ticks: { item: T; left: number }[];
}

/**
 * A day's work on a horizontal line: 06:00–22:00, extended by whole hours to hold all work and now. Overlapping
 * blocks get lanes, work without a duration becomes a tick, and a running block ends at `now`.
 */
export function layoutRibbon<T extends TimeSpan & { running: boolean }>(items: T[], day: string, now: Date): Ribbon<T> {
  const live = items.map((item) => (item.running ? { ...item, end: now > item.start ? now : item.start } : item));
  const placed = layoutDay(live, day, MIN_BLOCK_MINUTES);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const axis = axisFor([placed]);
  const startHour = Math.min(axis.startHour, Math.floor(nowMin / 60));
  const endHour = Math.max(axis.endHour, Math.ceil(nowMin / 60));
  const at = (minutes: number) => ((minutes - startHour * 60) / ((endHour - startHour) * 60)) * 100;

  const marks = placed.filter((p) => p.item.kind === 'marker');
  const nowLeft = at(nowMin);
  const tickLefts = marks.map((p) => at(p.startMin));
  // What was just checked can be a little ahead of `now`, which only ticks along.
  const reached = tickLefts.filter((left) => left <= at(nowMin + 2)).length;
  const lefts = [
    // A crowd of ticks must not push what is done past now.
    ...spread(tickLefts.slice(0, reached), TICK_GAP, 0, nowLeft),
    ...spread(tickLefts.slice(reached), TICK_GAP, Math.min(nowLeft + TICK_GAP, 100), 100),
  ];
  return {
    hours: Array.from({ length: endHour - startHour + 1 }, (_, i) => ({ hour: startHour + i, left: at((startHour + i) * 60) })),
    now: nowLeft,
    blocks: placed
      .filter((p) => p.item.kind === 'block')
      .map((p) => {
        const width = at(p.endMin) - at(p.startMin);
        // A short stretch that has just ended or started is drawn back from now, not into the time to come.
        const left = p.item.end.getTime() <= now.getTime() + 60_000 ? Math.max(0, Math.min(at(p.startMin), nowLeft - width)) : at(p.startMin);
        return { item: p.item, left, width, lane: p.lane, lanes: p.lanes };
      }),
    ticks: marks.map((p, i) => ({ item: p.item, left: lefts[i] ?? 0 })),
  };
}

/** Moves ascending positions apart to at least `gap` (less when they do not fit), within `min` to `max`; a crowd stays centred on where it was. */
export function spread(positions: number[], gap: number, min = 0, max = 100): number[] {
  const step = positions.length > 1 ? Math.min(gap, (max - min) / (positions.length - 1)) : gap;
  const crowds: { sum: number; count: number; start: number }[] = [];
  const startOf = (sum: number, count: number) => {
    const length = (count - 1) * step;
    return Math.min(Math.max(sum / count - length / 2, min), max - length);
  };
  for (const position of positions) {
    let crowd = { sum: position, count: 1, start: startOf(position, 1) };
    for (let last = crowds.at(-1); last && last.start + last.count * step > crowd.start; last = crowds.at(-1)) {
      crowds.pop();
      const sum = last.sum + crowd.sum;
      const count = last.count + crowd.count;
      crowd = { sum, count, start: startOf(sum, count) };
    }
    crowds.push(crowd);
  }
  return crowds.flatMap((crowd) => Array.from({ length: crowd.count }, (_, i) => crowd.start + i * step));
}
