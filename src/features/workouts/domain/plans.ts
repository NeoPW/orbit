// A workout's plan (see openspec workout-plans): targets, progression, supersets and training days, as pure functions.

import type { ExerciseKind, Target } from '../../../core/db/schema.ts';
import { addDays } from '../../../core/dates/today.ts';
import { WEEKDAY_NAMES, weekStartOf } from '../../habits/domain/habits.ts';
import { formatAdded, type SetValues } from './sessions.ts';

export const MAX_TARGET_SETS = 10;
export const MAX_TARGET_REPS = 100;
export const MAX_WARMUPS = 3;
export const DEFAULT_STEP_KG = 2.5;
export const MIN_STEP_KG = 0.5;
export const MAX_STEP_KG = 20;

/** Whether exercises of the kind can have a target. */
export function takesTarget(kind: ExerciseKind): boolean {
  return kind === 'strength' || kind === 'bodyweight';
}

/** A target as typed in the workout form. */
export interface TargetInput {
  sets: string;
  repMin: string;
  /** Empty for no top. */
  repMax: string;
  toFailure: boolean;
  warmups: number;
  progression: boolean;
  step: string;
}

export interface TargetErrors {
  sets?: string;
  reps?: string;
  step?: string;
}

export const NEW_TARGET: TargetInput = { sets: '3', repMin: '8', repMax: '12', toFailure: false, warmups: 0, progression: true, step: String(DEFAULT_STEP_KG) };

export function targetToInput(target: Target): TargetInput {
  return {
    sets: String(target.sets),
    repMin: String(target.repMin),
    repMax: target.repMax === null ? '' : String(target.repMax),
    toFailure: target.toFailure,
    warmups: target.warmups,
    progression: target.progression,
    step: String(target.stepKg),
  };
}

/** A whole number from 1 to `max`, or NaN. */
function count(text: string, max: number): number {
  const n = /^\d+$/.test(text.trim()) ? Number(text.trim()) : NaN;
  return n >= 1 && n <= max ? n : NaN;
}

/** The target of the form, or the errors of its fields. Warm-ups are kept for strength only. */
export function parseTarget(kind: ExerciseKind, input: TargetInput): { ok: true; target: Target } | { ok: false; errors: TargetErrors } {
  const sets = count(input.sets, MAX_TARGET_SETS);
  const repMin = count(input.repMin, MAX_TARGET_REPS);
  const repMax = input.repMax.trim() === '' ? null : count(input.repMax, MAX_TARGET_REPS);
  const stepText = input.step.trim().replace(',', '.');
  const stepKg = stepText === '' ? DEFAULT_STEP_KG : /^\d+(\.\d+)?$/.test(stepText) ? Number(stepText) : NaN;
  const errors: TargetErrors = {
    ...(Number.isNaN(sets) ? { sets: `Enter 1 to ${MAX_TARGET_SETS} sets` } : {}),
    ...(Number.isNaN(repMin) || Number.isNaN(repMax) ? { reps: `Enter 1 to ${MAX_TARGET_REPS} reps` } : {}),
    ...(repMax !== null && repMax < repMin ? { reps: 'Enter a rep range from low to high' } : {}),
    ...(!(stepKg >= MIN_STEP_KG && stepKg <= MAX_STEP_KG) ? { step: `Enter a step from ${MIN_STEP_KG} to ${MAX_STEP_KG} kg` } : {}),
  };
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  const warmups = kind === 'strength' ? Math.min(MAX_WARMUPS, Math.max(0, input.warmups)) : 0;
  return { ok: true, target: { sets, repMin, repMax, toFailure: input.toFailure, warmups, progression: input.progression, stepKg } };
}

/** The rep range: "6–8", "10+" without a top, "5" when both are the same. */
export function formatReps(target: Pick<Target, 'repMin' | 'repMax'>): string {
  if (target.repMax === null) return `${target.repMin}+`;
  return target.repMax === target.repMin ? String(target.repMin) : `${target.repMin}–${target.repMax}`;
}

/** "4 × 6–8", "3 × 8–12 · last to failure". */
export function formatTarget(target: Target): string {
  return `${target.sets} × ${formatReps(target)}${target.toFailure ? ' · last to failure' : ''}`;
}

/** The items in groups: consecutive items linked with the next form one group (a superset when it has more than one). */
export function supersetGroups<T>(items: readonly T[], linksNext: (item: T) => boolean): T[][] {
  const groups: T[][] = [];
  let open = false;
  for (const item of items) {
    if (open) groups.at(-1)!.push(item);
    else groups.push([item]);
    open = linksNext(item);
  }
  return groups;
}

/** Training days in week order: "Mon · Thu". */
export function formatDays(days: readonly number[] | null): string {
  return [...(days ?? [])]
    .sort((a, b) => a - b)
    .flatMap((day) => WEEKDAY_NAMES[day - 1] ?? [])
    .join(' · ');
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/** The weight a set counts with in progression: none counts as 0. */
const weightOf = (set: SetValues) => set.weightKg ?? 0;

/** Progression's choice for the next session: the weight and each set's reps, and whether the weight goes up. */
function progress(target: Target, last: readonly SetValues[]) {
  const first = last[0];
  if (!target.progression || !first) return null;
  const top = target.repMax;
  const up = top !== null && last.length >= target.sets && last.every((s) => (s.reps ?? 0) >= top);
  const weight = round(weightOf(first) + (up ? target.stepKg : 0));
  const reps = Array.from({ length: target.sets }, (_, i) => {
    if (up) return target.repMin;
    const more = ((last[i] ?? last.at(-1)!).reps ?? 0) + 1;
    return top === null ? more : Math.min(more, top);
  });
  return { up, weight, reps };
}

/**
 * The suggested values of each planned work set from last time's work sets (see "Suggestion from progression");
 * null without progression or last time.
 */
export function suggest(kind: ExerciseKind, target: Target, last: readonly SetValues[]): SetValues[] | null {
  const next = progress(target, last);
  if (!next) return null;
  const weightKg = kind === 'bodyweight' && next.weight === 0 ? null : next.weight;
  return next.reps.map((reps) => ({ reps, weightKg, distance: null, durationSeconds: null }));
}

const kg = (n: number) => `${round(n)} kg`;

/** Last time's work sets in the hint: "4 × 8 at 60 kg", "10, 10, 9", "12, 12, 12 at +10 kg". */
function describe(kind: ExerciseKind, last: readonly SetValues[]): string {
  const weight = (s: SetValues) => (kind === 'bodyweight' ? (weightOf(s) === 0 ? '' : ` at ${formatAdded(weightOf(s))}`) : ` at ${kg(weightOf(s))}`);
  const sameWeight = last.every((s) => weightOf(s) === weightOf(last[0]!));
  if (!sameWeight) return last.map((s) => `${s.reps ?? 0}${weight(s)}`).join(', ');
  const reps = last.map((s) => s.reps ?? 0);
  const sameReps = reps.every((r) => r === reps[0]);
  const list = kind === 'strength' && sameReps && reps.length > 1 ? `${reps.length} × ${reps[0]}` : reps.join(', ');
  return `${list}${weight(last[0]!)}`;
}

/** The hint of an exercise whose target has progression and last time; null otherwise. */
export function exerciseHint(kind: ExerciseKind, target: Target | null, last: readonly SetValues[]): string | null {
  return target ? hint(kind, target, last) : null;
}

/** The one hint line of an exercise with a suggestion from progression; null without one. */
export function hint(kind: ExerciseKind, target: Target, last: readonly SetValues[]): string | null {
  const next = progress(target, last);
  if (!next) return null;
  if (!next.up) return `Last time ${describe(kind, last)} — aim for ${next.reps[0]}`;
  const to = kind !== 'bodyweight' ? kg(next.weight) : next.weight === 0 ? 'bodyweight only' : formatAdded(next.weight);
  return `Last time ${describe(kind, last)} — up to ${to}`;
}

/** The next exercise after `from` in session order that is not done, wrapping to the start; null when all are done. */
export function nextInPlan<T extends { id: string; done: boolean }>(list: readonly T[], from: string): T | null {
  const at = list.findIndex((e) => e.id === from);
  const after = [...list.slice(at + 1), ...list.slice(0, Math.max(0, at))];
  return after.find((e) => !e.done) ?? null;
}

/**
 * What follows a set of `id` in its superset group: no rest before the group's end, going on to the next member
 * still to do; after the last member a rest, and back to the group's first member still to do. `goTo` is null to
 * stay. An exercise outside a superset rests and stays.
 */
export function nextInGroup<T extends { id: string; done: boolean }>(group: readonly T[], id: string): { rest: boolean; goTo: string | null } {
  if (group.length < 2) return { rest: true, goTo: null };
  const at = group.findIndex((e) => e.id === id);
  const last = at === group.length - 1;
  const rest = last;
  const candidates = last ? group : group.slice(at + 1);
  const next = candidates.find((e) => !e.done);
  return { rest, goTo: next && next.id !== id ? next.id : null };
}

/** A workout as Next up and the week need it. */
export interface PlannedWorkout {
  id: string;
  name: string;
  /** Training days, 1 = Monday ... 7 = Sunday. */
  days: number[];
}

/** A finished session with the local date it started on. */
export interface DoneSession {
  id: string;
  workoutId: string | null;
  name: string;
  date: string;
}

/** The ISO weekday of a local date, 1 = Monday. */
const weekdayOf = (date: string) => ((new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;

/** The workouts planned for the date that have no finished session on it, by name. */
function openOn<T extends PlannedWorkout>(workouts: readonly T[], done: readonly DoneSession[], date: string): T[] {
  return workouts
    .filter((w) => w.days.includes(weekdayOf(date)) && !done.some((s) => s.workoutId === w.id && s.date === date))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
}

/**
 * The workout to do next: today's (not done today yet), else the first of the next six days, labelled "today" or
 * with its weekday; null without one.
 */
export function nextUp<T extends PlannedWorkout>(workouts: readonly T[], done: readonly DoneSession[], today: string): { workout: T; when: string } | null {
  for (let offset = 0; offset <= 6; offset++) {
    const date = addDays(today, offset);
    const workout = openOn(workouts, done, date)[0];
    if (workout) return { workout, when: offset === 0 ? 'today' : WEEKDAY_NAMES[weekdayOf(date) - 1]! };
  }
  return null;
}

export interface WeekDay {
  date: string;
  done: DoneSession[];
  /** Planned for today or later and not done that day. */
  planned: PlannedWorkout[];
}

/** The current week, Monday to Sunday, and its finished sessions against its planned workout days. */
export function weekStrip(workouts: readonly PlannedWorkout[], done: readonly DoneSession[], today: string): { days: WeekDay[]; done: number; planned: number } {
  const monday = weekStartOf(today);
  const days = Array.from({ length: 7 }, (_, i): WeekDay => {
    const date = addDays(monday, i);
    return { date, done: done.filter((s) => s.date === date), planned: date >= today ? openOn(workouts, done, date) : [] };
  });
  return {
    days,
    done: days.reduce((n, d) => n + d.done.length, 0),
    planned: workouts.reduce((n, w) => n + w.days.length, 0),
  };
}

/** An exercise in a plan preview: its target and the suggested weight (for bodyweight the added weight). */
export function previewText(kind: ExerciseKind, target: Target | null, last: readonly SetValues[]): string {
  const weight = ((target && suggest(kind, target, last)) ?? last)[0]?.weightKg ?? null;
  const shown = weight === null ? null : kind === 'bodyweight' ? (weight === 0 ? null : formatAdded(weight)) : kind === 'strength' ? kg(weight) : null;
  return [target ? formatTarget(target) : null, shown].filter(Boolean).join(' · ');
}
