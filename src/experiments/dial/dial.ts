/** Geometry of the 24-hour dial: midnight at the bottom, 6 at the left, noon at the top, 18 at the right. */
import { MIN_BLOCK_MINUTES, type Placed, type TimeSpan } from '../../features/timeline/domain/day-timeline.ts';

const DAY = 1440;

/** Degrees clockwise from the top for minutes after midnight. */
export function angleOf(minutes: number): number {
  return (180 + minutes / 4) % 360;
}

/** The point at `angle` (degrees clockwise from the top) and `radius` around the origin. */
export function pointAt(angle: number, radius: number): { x: number; y: number } {
  const rad = (angle * Math.PI) / 180;
  return { x: radius * Math.sin(rad), y: -radius * Math.cos(rad) };
}

/** The minutes an arc covers: at least `min` long, also for work right before midnight, where the start moves back. */
export function arcSpan(p: { startMin: number; endMin: number }, min: number = MIN_BLOCK_MINUTES): { from: number; to: number } {
  const to = Math.min(DAY, Math.max(p.endMin, p.startMin + min));
  return { from: Math.max(0, Math.min(p.startMin, to - min)), to };
}

export interface Ring {
  inner: number;
  outer: number;
}

/**
 * The rings of the work band from the outside in, one per lane. There are always at least two, so a day without
 * overlaps looks the same as one with two at once; more make every ring thinner.
 */
export function ringsFor(lanes: number, band: Ring, gap: number): Ring[] {
  const count = Math.max(2, lanes);
  const width = (band.outer - band.inner - gap * (count - 1)) / count;
  return Array.from({ length: count }, (_, i) => {
    const outer = band.outer - i * (width + gap);
    return { inner: outer - width, outer };
  });
}

const round = (n: number) => Math.round(n * 100) / 100;

/** SVG path of a ring segment between two times of the day, drawn `inset` smaller on all sides (for a rounded stroke). */
export function segmentPath(from: number, to: number, ring: Ring, inset = 0): string {
  const inner = ring.inner + inset;
  const outer = ring.outer - inset;
  const degrees = (length: number, radius: number) => (length / radius) * (180 / Math.PI);
  const start = 180 + from / 4;
  // A whole turn would start and end on the same point and draw nothing.
  const end = Math.min(180 + to / 4, start + 359.9);
  const at = (angle: number, radius: number) => {
    const { x, y } = pointAt(angle, radius);
    return `${round(x)} ${round(y)}`;
  };
  const a = degrees(inset, outer);
  const b = degrees(inset, inner);
  const large = end - start > 180 ? 1 : 0;
  return [
    `M ${at(start + a, outer)}`,
    `A ${outer} ${outer} 0 ${large} 1 ${at(end - a, outer)}`,
    `L ${at(end - b, inner)}`,
    `A ${inner} ${inner} 0 ${large} 0 ${at(start + b, inner)}`,
    'Z',
  ].join(' ');
}

/** Moves times that are closer than `gap` minutes apart along the dial, keeping their order and staying within the day. */
export function spreadTimes(times: number[], gap: number): number[] {
  const order = times.map((time, index) => ({ time, index })).sort((a, b) => a.time - b.time || a.index - b.index);
  const placed: number[] = [];
  for (const { time } of order) placed.push(Math.max(time, (placed[placed.length - 1] ?? -Infinity) + gap));
  let limit = DAY;
  for (let i = placed.length - 1; i >= 0; i--) {
    placed[i] = Math.min(placed[i] ?? 0, limit);
    limit = (placed[i] ?? 0) - gap;
  }
  const result: number[] = [];
  order.forEach(({ index }, i) => (result[index] = placed[i] ?? 0));
  return result;
}

/** Angles of `count` bodies spread evenly over their orbit, symmetric to the vertical; an odd one sits at the top. */
export function bodyAngles(count: number): number[] {
  const offset = count % 2 === 0 ? 0.5 : 0;
  return Array.from({ length: count }, (_, i) => (360 / count) * (i + offset));
}

/** Minutes worked on the day; of work that crosses midnight at most the part drawn on it. */
export function workedMinutes(placed: Placed<TimeSpan & { minutes: number }>[], day: string): number {
  const midnight = new Date(`${day}T00:00:00`).getTime();
  const next = new Date(midnight);
  next.setDate(next.getDate() + 1);
  return placed.reduce((sum, { item }) => {
    const before = Math.max(0, midnight - item.start.getTime());
    const after = Math.max(0, item.end.getTime() - next.getTime());
    if (before + after === 0) return sum + item.minutes;
    const within = Math.round((item.end.getTime() - item.start.getTime() - before - after) / 60000);
    return sum + Math.min(item.minutes, within);
  }, 0);
}
