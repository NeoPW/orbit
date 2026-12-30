// Bests, estimated one-rep max, weight moved and comparisons (see openspec exercise-history), as pure functions.
// Warm-up sets count for nothing but weight moved.

import type { Equipment, ExerciseKind } from '../../../core/db/schema.ts';
import type { SetValues } from './sessions.ts';

export type HistorySet = SetValues & { warmup?: boolean };

const EPSILON = 1e-9;

const work = <T extends HistorySet>(sets: readonly T[]): T[] => sets.filter((s) => !s.warmup);
const reps = (set: SetValues) => set.reps ?? 0;
/** A set's weight; for bodyweight its added weight, none counting as 0. */
const weight = (set: SetValues) => set.weightKg ?? 0;
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** The estimated one-rep max of a strength set: weight × (1 + reps ÷ 30), the weight itself for 1 rep. */
export function e1rm(kg: number, count: number): number {
  return count <= 1 ? kg : kg * (1 + count / 30);
}

const setMax = (set: SetValues) => e1rm(weight(set), reps(set));

/**
 * The best work set: strength the highest estimated one-rep max, bodyweight the most reps and among those the most
 * added weight. Null for other types or without sets.
 */
export function bestSet<T extends HistorySet>(kind: ExerciseKind, sets: readonly T[]): T | null {
  if (kind !== 'strength' && kind !== 'bodyweight') return null;
  const better = (a: T, b: T) => (kind === 'strength' ? setMax(a) > setMax(b) : reps(a) > reps(b) || (reps(a) === reps(b) && weight(a) > weight(b)));
  return work(sets).reduce<T | null>((best, set) => (!best || better(set, best) ? set : best), null);
}

/**
 * The work set of a session that sets a new best over the work sets of earlier sessions, the best of those that do:
 * strength a higher estimated one-rep max; bodyweight a set no earlier one had at least as many reps and as much
 * added weight as. Null without one, and always the first time.
 */
export function newBestSet<T extends HistorySet>(kind: ExerciseKind, sets: readonly T[], earlier: readonly HistorySet[]): T | null {
  const before = work(earlier);
  if (before.length === 0) return null;
  if (kind === 'strength') {
    const best = Math.max(...before.map(setMax));
    return bestSet(
      kind,
      sets.filter((s) => setMax(s) > best + EPSILON),
    );
  }
  if (kind !== 'bodyweight') return null;
  return bestSet(
    kind,
    sets.filter((s) => !before.some((e) => reps(e) >= reps(s) && weight(e) >= weight(s))),
  );
}

export function isNewBest(kind: ExerciseKind, sets: readonly HistorySet[], earlier: readonly HistorySet[]): boolean {
  return newBestSet(kind, sets, earlier) !== null;
}

/** One finished session of an exercise, with its sets. */
export interface PastSession {
  id: string;
  name: string;
  startedAt: string;
  sets: HistorySet[];
}

/** The ids of the sessions that set a new best over those started before them. */
export function bestSessions(kind: ExerciseKind, sessions: readonly PastSession[]): Set<string> {
  const ids = new Set<string>();
  const earlier: HistorySet[] = [];
  for (const session of [...sessions].sort((a, b) => a.startedAt.localeCompare(b.startedAt))) {
    if (isNewBest(kind, session.sets, earlier)) ids.add(session.id);
    earlier.push(...session.sets);
  }
  return ids;
}

/** What an exercise's history leads with. */
export interface Figures {
  best: HistorySet | null;
  /** The best estimated one-rep max in whole kg; strength only. */
  e1rm: number | null;
  /** The most reps in one session; bodyweight only. */
  sessionReps: number | null;
  sessions: number;
}

export function figures(kind: ExerciseKind, sessions: readonly PastSession[]): Figures {
  const done = sessions.filter((s) => work(s.sets).length > 0);
  const best = bestSet(
    kind,
    done.flatMap((s) => s.sets),
  );
  return {
    best,
    e1rm: kind === 'strength' && best ? Math.round(setMax(best)) : null,
    sessionReps: kind === 'bodyweight' && done.length > 0 ? Math.max(...done.map((s) => sum(work(s.sets).map(reps)))) : null,
    sessions: done.length,
  };
}

/**
 * Reps × kg over strength sets (twice for dumbbells, one in each hand) and reps × added weight over bodyweight sets
 * with a positive one, warm-ups included.
 */
export function weightMoved(exercises: readonly { kind: ExerciseKind; equipment: Equipment | null; sets: readonly SetValues[] }[]): number {
  const total = sum(
    exercises.flatMap(({ kind, equipment, sets }) => {
      if (kind !== 'strength' && kind !== 'bodyweight') return [];
      const hands = kind === 'strength' && equipment === 'dumbbell' ? 2 : 1;
      return sets.map((s) => reps(s) * Math.max(0, weight(s)) * hands);
    }),
  );
  return Math.round(total * 1000) / 1000;
}

/** A session's change against last time: "↑ 2.5 kg", "↓ 1 rep", "same"; null for other types or without both. */
export function compare(kind: ExerciseKind, now: readonly HistorySet[], last: readonly HistorySet[]): string | null {
  if (kind !== 'strength' && kind !== 'bodyweight') return null;
  const a = work(now);
  const b = work(last);
  if (a.length === 0 || b.length === 0) return null;
  const heaviest = Math.max(...a.map(weight)) - Math.max(...b.map(weight));
  const change = Math.abs(heaviest) > EPSILON ? heaviest : sum(a.map(reps)) - sum(b.map(reps));
  if (change === 0) return 'same';
  const amount = Math.round(Math.abs(change) * 1000) / 1000;
  const unit = Math.abs(heaviest) > EPSILON ? 'kg' : amount === 1 ? 'rep' : 'reps';
  return `${change > 0 ? '↑' : '↓'} ${amount} ${unit}`;
}

export type Metric = 'e1rm' | 'top' | 'volume' | 'best' | 'reps';

/** The values a history charts for each type, the first one shown at the start. */
export const METRICS: Partial<Record<ExerciseKind, { value: Metric; label: string }[]>> = {
  strength: [
    { value: 'e1rm', label: 'Est. 1RM' },
    { value: 'top', label: 'Top weight' },
    { value: 'volume', label: 'Volume' },
  ],
  bodyweight: [
    { value: 'best', label: 'Best set' },
    { value: 'reps', label: 'Total reps' },
  ],
};

const MEASURE: Record<Metric, (sets: readonly SetValues[]) => number> = {
  e1rm: (sets) => Math.round(Math.max(...sets.map(setMax))),
  top: (sets) => Math.max(...sets.map(weight)),
  volume: (sets) => sum(sets.map((s) => reps(s) * weight(s))),
  best: (sets) => Math.max(...sets.map(reps)),
  reps: (sets) => sum(sets.map(reps)),
};

export const TREND_SESSIONS = 20;

/** One value per session with work sets, of the last 20, oldest first. `sessions` may come in any order. */
export function trend<T extends { startedAt: string; sets: readonly HistorySet[] }>(sessions: readonly T[], metric: Metric): { session: T; value: number }[] {
  return sessions
    .filter((s) => work(s.sets).length > 0)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .slice(-TREND_SESSIONS)
    .map((session) => ({ session, value: MEASURE[metric](work(session.sets)) }));
}

/** "3,295 kg" */
export function formatMoved(kg: number): string {
  return `${kg.toLocaleString('en-US', { maximumFractionDigits: 1 })} kg`;
}

/** A finished session in numbers (see openspec exercise-history, "Session summary"); warm-ups count here. */
export function totals(exercises: readonly { kind: ExerciseKind; equipment: Equipment | null; sets: readonly SetValues[] }[]) {
  const repsOf = exercises.filter((e) => e.kind === 'strength' || e.kind === 'bodyweight').flatMap((e) => e.sets.map(reps));
  return { sets: sum(exercises.map((e) => e.sets.length)), reps: sum(repsOf), moved: weightMoved(exercises) };
}
