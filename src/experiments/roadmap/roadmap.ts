import { daysUntil } from '../../core/dates/deadline.ts';
import { addDays } from '../../core/dates/today.ts';
import { weekStartOf } from '../../features/habits/domain/habits.ts';

// The geometry of the roadmap. Calendar dates become whole day numbers (no time zone, so no DST), and a day number
// becomes a position with `(day - from) * pxPerDay`. Ends are exclusive: a bar covers its last day.

const EPOCH = '1970-01-01';

export const toDay = (date: string): number => daysUntil(date, EPOCH);
export const fromDay = (day: number): string => addDays(EPOCH, Math.floor(day));

export type Zoom = 'month' | 'quarter' | 'year';

export const ZOOMS: readonly Zoom[] = ['month', 'quarter', 'year'];

/** How many days fill the width of the timeline. */
const DAYS_SHOWN: Record<Zoom, number> = { month: 35, quarter: 98, year: 371 };

export const pxPerDay = (zoom: Zoom, width: number): number => Math.max(width, 240) / DAYS_SHOWN[zoom];

/** One step closer (1) or further out (-1), staying within the three levels. */
export function zoomBy(zoom: Zoom, step: 1 | -1): Zoom {
  return ZOOMS[ZOOMS.indexOf(zoom) - step] ?? zoom;
}

/** Days from `start` up to, not including, `end`. */
export interface Span {
  start: number;
  end: number;
}

/** Keeps a mistyped year from making the timeline millions of pixels wide. */
const MAX_REACH = 3653;
const MARGIN = 200;

/** Whole months around today and all `days`, with room to scroll on both sides. */
export function timelineSpan(days: readonly number[], today: number): Span {
  const near = days.filter((d) => Math.abs(d - today) <= MAX_REACH);
  const first = Math.min(today, ...near) - MARGIN;
  const last = Math.max(today, ...near) + MARGIN;
  return { start: monthStart(first), end: nextMonth(last) };
}

/** The part of `bar` inside `frame`; null when nothing is left. */
export function clipBar(bar: Span, frame: Span): Span | null {
  const start = Math.max(bar.start, frame.start);
  const end = Math.min(bar.end, frame.end);
  return end > start ? { start, end } : null;
}

function monthStart(day: number): number {
  return toDay(`${fromDay(day).slice(0, 7)}-01`);
}

function nextMonth(day: number): number {
  return monthStart(monthStart(day) + 32);
}

export interface AxisPart extends Span {
  label: string;
  /** The start of a bigger unit (a month between weeks), drawn with a stronger line. */
  strong: boolean;
}

export interface Axis {
  /** Months, or years when zoomed out. */
  major: AxisPart[];
  /** Days, weeks (from Monday) or months. */
  minor: AxisPart[];
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The labelled parts of the axis that touch `span`. */
export function axisParts(zoom: Zoom, span: Span): Axis {
  const months: (Span & { month: number; year: string })[] = [];
  for (let start = monthStart(span.start); start < span.end; start = nextMonth(start)) {
    const date = fromDay(start);
    months.push({ start, end: nextMonth(start), month: Number(date.slice(5, 7)) - 1, year: date.slice(0, 4) });
  }
  if (zoom === 'year') {
    const years = [...new Set(months.map((m) => m.year))];
    return {
      major: years.map((year) => ({ start: toDay(`${year}-01-01`), end: toDay(`${Number(year) + 1}-01-01`), label: year, strong: true })),
      minor: months.map(({ start, end, month }) => ({ start, end, label: (MONTHS[month] as string).slice(0, 3), strong: month === 0 })),
    };
  }
  const major = months.map(({ start, end, month, year }) => ({ start, end, label: `${MONTHS[month]} ${year}`, strong: true }));
  const step = zoom === 'month' ? 1 : 7;
  const minor: AxisPart[] = [];
  for (let start = zoom === 'month' ? span.start : toDay(weekStartOf(fromDay(span.start))); start < span.end; start += step) {
    const date = fromDay(start);
    minor.push({ start, end: start + step, label: String(Number(date.slice(8, 10))), strong: zoom === 'month' && weekStartOf(date) === date });
  }
  return { major, minor };
}

/** Whether a day has room for its number; in narrow columns only Monday, Wednesday and Friday have. */
export function showsDay(day: number, px: number): boolean {
  return px >= 24 || [0, 2, 4].includes(day - toDay(weekStartOf(fromDay(day))));
}

export interface Pace {
  /** Where the filled part of the goal's bar ends, in days. */
  reached: number;
  /** Where it should end today: today, or an end of the bar when today is outside. */
  expected: number;
  /** Share of the goal's time that is gone, 0 to 1. */
  elapsed: number;
  /** Whole days ahead (positive) or behind (negative). */
  days: number;
  state: 'done' | 'not-started' | 'over' | 'ahead' | 'behind' | 'on-pace';
}

/** A difference this small (share of the goal's time) is still on pace. */
const TOLERANCE = 0.03;

/** Compares progress (0 to 1) with the time gone. The day itself counts half, so a goal is not behind in the morning. */
export function paceOf(goal: Span, progress: number, today: number): Pace {
  const length = goal.end - goal.start;
  const expected = Math.min(goal.end, Math.max(goal.start, today + 0.5));
  const elapsed = (expected - goal.start) / length;
  const reached = goal.start + length * Math.min(1, Math.max(0, progress));
  const days = Math.round(reached - expected);
  const state =
    progress >= 1
      ? 'done'
      : today < goal.start
        ? 'not-started'
        : today >= goal.end
          ? 'over'
          : days === 0 || Math.abs(progress - elapsed) <= TOLERANCE
            ? 'on-pace'
            : days > 0
              ? 'ahead'
              : 'behind';
  return { reached, expected, elapsed, days, state };
}

const countDays = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

export function paceText({ state, days }: Pace): string {
  switch (state) {
    case 'done':
      return 'Reached';
    case 'not-started':
      return 'Not started yet';
    case 'over':
      return 'Time is up';
    case 'on-pace':
      return 'On pace';
    default:
      return `${countDays(Math.abs(days))} ${state}`;
  }
}

export interface Cluster<T> {
  /** Position in pixels, the middle of its items. */
  x: number;
  items: T[];
}

/** Joins marks that are less than `gap` pixels from the previous one, so none hides another. */
export function clusterMarks<T extends { x: number }>(marks: readonly T[], gap: number): Cluster<T>[] {
  const groups: T[][] = [];
  for (const mark of [...marks].sort((a, b) => a.x - b.x)) {
    const group = groups[groups.length - 1];
    const last = group?.[group.length - 1];
    if (group && last && mark.x - last.x < gap) group.push(mark);
    else groups.push([mark]);
  }
  return groups.map((items) => ({ x: ((items[0]?.x ?? 0) + (items[items.length - 1]?.x ?? 0)) / 2, items }));
}

/** Puts each bar on the first line where it does not overlap the bars before it; returns the line of each, in the given order. */
export function packLanes(bars: readonly Span[]): number[] {
  const ends: number[] = [];
  const lines = new Array<number>(bars.length).fill(0);
  const order = bars.map((_, i) => i).sort((a, b) => (bars[a] as Span).start - (bars[b] as Span).start || a - b);
  for (const i of order) {
    const bar = bars[i] as Span;
    let line = ends.findIndex((end) => end <= bar.start);
    if (line === -1) line = ends.length;
    ends[line] = bar.end;
    lines[i] = line;
  }
  return lines;
}

/** Collects what is due in each part of the axis; parts with nothing are left out. */
export function dueByPart<T extends { day: number }>(parts: readonly Span[], due: readonly T[]): (Span & { items: T[] })[] {
  return parts
    .map(({ start, end }) => ({ start, end, items: due.filter((d) => d.day >= start && d.day < end).sort((a, b) => a.day - b.day) }))
    .filter((part) => part.items.length > 0);
}
