import type { DistanceUnit, ExerciseKind, Target } from '../../../core/db/schema.ts';

/** The stored values of a set; which ones are set depends on the exercise's kind. */
export interface SetValues {
  reps: number | null;
  weightKg: number | null;
  distance: number | null;
  durationSeconds: number | null;
}

/** A set's inputs as typed. */
export interface SetInput {
  reps: string;
  weight: string;
  distance: string;
  duration: string;
}

export type SetResult = { ok: true; values: SetValues } | { ok: false; error: string };

/** The largest added weight or assistance of a bodyweight set, in kg. */
export const MAX_ADDED_KG = 200;

export const EMPTY_INPUT: SetInput = { reps: '', weight: '', distance: '', duration: '' };

/** A decimal number as typed; a comma counts as the decimal point. NaN when it is not a number. */
function parseDecimal(text: string): number {
  const clean = text.trim().replace(',', '.');
  return /^\d+(\.\d+)?$|^\.\d+$/.test(clean) ? Number(clean) : NaN;
}

/** An added weight as typed ("10", "+10", "-15", "−15"); empty is 0. NaN when it is not a number. */
function parseAdded(text: string): number {
  const clean = text.trim().replace('−', '-');
  if (clean === '') return 0;
  const sign = clean.startsWith('-') ? -1 : 1;
  return sign * parseDecimal(clean.replace(/^[+-]/, ''));
}

/** `m:ss` or `h:mm:ss` in seconds, or null when the text has another form. */
export function parseSetDuration(text: string): number | null {
  const match = /^(?:(\d+):([0-5]\d)|(\d+):([0-5]\d):([0-5]\d))$/.exec(text.trim());
  if (!match) return null;
  if (match[1] !== undefined) return Number(match[1]) * 60 + Number(match[2]);
  return Number(match[3]) * 3600 + Number(match[4]) * 60 + Number(match[5]);
}

/** Seconds as typed for a timed value: whole seconds ("45") or `m:ss` / `h:mm:ss`; null for another form. */
export function parseSeconds(text: string): number | null {
  const clean = text.trim();
  return /^\d+$/.test(clean) ? Number(clean) : parseSetDuration(clean);
}

export function validateSet(kind: ExerciseKind, input: SetInput): SetResult {
  if (kind === 'timed') {
    const seconds = parseSeconds(input.duration);
    if (seconds === null) return { ok: false, error: 'Enter the time as seconds or m:ss' };
    if (seconds <= 0) return { ok: false, error: 'Enter a time above 0:00' };
    return { ok: true, values: { reps: null, weightKg: null, distance: null, durationSeconds: seconds } };
  }
  if (kind === 'endurance') {
    const distance = parseDecimal(input.distance);
    if (!(distance > 0)) return { ok: false, error: 'Enter a distance above 0' };
    const seconds = parseSetDuration(input.duration);
    if (seconds === null) return { ok: false, error: 'Enter the time as m:ss or h:mm:ss' };
    if (seconds <= 0) return { ok: false, error: 'Enter a time above 0:00' };
    return { ok: true, values: { reps: null, weightKg: null, distance, durationSeconds: seconds } };
  }
  const reps = Number(input.reps.trim());
  if (!/^\d+$/.test(input.reps.trim()) || reps < 1) return { ok: false, error: 'Enter at least 1 rep' };
  if (kind === 'bodyweight') {
    const added = parseAdded(input.weight);
    if (!(Math.abs(added) <= MAX_ADDED_KG)) return { ok: false, error: 'Enter an added weight from −200 to 200 kg' };
    return { ok: true, values: { reps, weightKg: added === 0 ? null : added, distance: null, durationSeconds: null } };
  }
  const weight = parseDecimal(input.weight);
  if (!(weight >= 0)) return { ok: false, error: 'Enter a weight of 0 kg or more' };
  return { ok: true, values: { reps, weightKg: weight, distance: null, durationSeconds: null } };
}

/** A number without trailing zeros: 60, 62.5, 5.25. */
function num(n: number): string {
  return String(Math.round(n * 1000) / 1000);
}

/** A bodyweight set's added weight: "+10 kg", "−15 kg" (assistance). */
export function formatAdded(kg: number): string {
  return `${kg < 0 ? '−' : '+'}${num(Math.abs(kg))} kg`;
}

const two = (n: number) => String(n).padStart(2, '0');

/** `m:ss` under an hour, else `h:mm:ss`. */
export function formatSetDuration(seconds: number): string {
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
}

/** The set as one short text: "8 × 60 kg", "12 reps", "5.2 km in 28:40", "0:45". */
export function formatSet(kind: ExerciseKind, set: SetValues, unit: DistanceUnit | null): string {
  if (kind === 'timed') return formatSetDuration(set.durationSeconds ?? 0);
  if (kind === 'endurance') return `${num(set.distance ?? 0)} ${unit ?? 'km'} in ${formatSetDuration(set.durationSeconds ?? 0)}`;
  const reps = set.reps ?? 0;
  if (kind === 'bodyweight') return `${reps} ${reps === 1 ? 'rep' : 'reps'}${set.weightKg ? ` at ${formatAdded(set.weightKg)}` : ''}`;
  return `${reps} × ${num(set.weightKg ?? 0)} kg`;
}

/** Minutes and seconds per km (km exercises) or per 100 m (m exercises). */
export function pace(distance: number, seconds: number, unit: DistanceUnit): string {
  const per = unit === 'km' ? seconds / distance : seconds / (distance / 100);
  return `${formatSetDuration(per)} ${unit === 'km' ? '/km' : '/100 m'}`;
}

/** A session's length in whole minutes, rounded, at least 1. */
export function sessionMinutes(startedAt: string, endedAt: string): number {
  return Math.max(1, Math.round((new Date(endedAt).getTime() - new Date(startedAt).getTime()) / 60000));
}

/** One set of an earlier session, as loaded for "last time". */
export interface PastSetRow extends SetValues {
  exerciseId: string;
  sessionId: string;
  startedAt: string;
  position: number;
  warmup?: boolean;
}

export interface LastTime {
  sessionId: string;
  startedAt: string;
  sets: SetValues[];
}

/** The work sets of `exerciseId` in the most recently started session among `rows` that has any, in order; null without one. */
export function lastTime(exerciseId: string, rows: readonly PastSetRow[]): LastTime | null {
  const own = rows.filter((r) => r.exerciseId === exerciseId && !r.warmup);
  if (own.length === 0) return null;
  const latest = own.reduce((a, b) => (b.startedAt > a.startedAt ? b : a));
  const sets = own
    .filter((r) => r.sessionId === latest.sessionId)
    .sort((a, b) => a.position - b.position)
    .map(({ reps, weightKg, distance, durationSeconds }) => ({ reps, weightKg, distance, durationSeconds }));
  return { sessionId: latest.sessionId, startedAt: latest.startedAt, sets };
}

/** One row of an exercise's set list (see openspec workouts, "Set rows"). Warm-up rows have their own indexes. */
export type SetRow<T extends SetValues = SetValues> = { index: number; last: SetValues | null; warmup?: true } & (
  | { kind: 'done'; set: T }
  | { kind: 'planned' | 'open'; suggestion: SetValues | null }
);

/** The share of the first work set's weight that each warm-up suggests, by the number of warm-ups. */
const WARMUP_SHARES: readonly (readonly number[])[] = [[], [0.5], [0.5, 0.75], [0.4, 0.6, 0.8]];

/** The suggested warm-up sets: the bottom of the rep range at a share of the work weight, rounded down to 2.5 kg. */
export function warmupRows(workKg: number | null, warmups: number, repMin: number): SetValues[] {
  return (WARMUP_SHARES[warmups] ?? []).map((share) => ({
    reps: repMin,
    weightKg: workKg === null ? null : Math.floor((workKg * share) / 2.5 + 1e-9) * 2.5,
    distance: null,
    durationSeconds: null,
  }));
}

/** An exercise's target in a session, with the work sets progression suggests (null without progression or last time). */
export interface RowPlan {
  target: Target;
  suggested: readonly SetValues[] | null;
}

/**
 * The rows of an exercise: first the warm-ups of its target (logged ones done, the rest planned), then its logged
 * work sets (done), planned rows up to the target's sets (else last time's sets beyond the logged ones) and one open
 * row. A planned row suggests progression's set at its position, else last time's; the open row this session's last
 * work set, else last time's last. Each work row carries last time's set at its index.
 */
export function setRows<T extends SetValues & { warmup?: boolean }>(lastSets: readonly SetValues[], logged: readonly T[], plan?: RowPlan | null): SetRow<T>[] {
  const work = logged.filter((s) => !s.warmup);
  const warm = logged.filter((s) => s.warmup);
  const fallback = work.at(-1) ?? lastSets.at(-1) ?? null;
  const firstWork = plan?.suggested?.[0] ?? lastSets[0] ?? null;
  const warmPlan = plan ? warmupRows(firstWork?.weightKg ?? null, plan.target.warmups, plan.target.repMin) : [];

  const warmDone = warm.map((set, index): SetRow<T> => ({ kind: 'done', index, set, last: null, warmup: true }));
  const warmPlanned = warmPlan
    .slice(warm.length)
    .map((suggestion, i): SetRow<T> => ({ kind: 'planned', index: warm.length + i, suggestion, last: null, warmup: true }));
  const done = work.map((set, index): SetRow<T> => ({ kind: 'done', index, set, last: lastSets[index] ?? null }));
  const total = plan ? plan.target.sets : lastSets.length;
  const planned = Array.from({ length: Math.max(0, total - work.length) }, (_, i): SetRow<T> => {
    const index = work.length + i;
    return { kind: 'planned', index, suggestion: plan?.suggested?.[index] ?? lastSets[index] ?? fallback, last: lastSets[index] ?? null };
  });
  const openIndex = Math.max(total, work.length);
  const open: SetRow<T> = { kind: 'open', index: openIndex, suggestion: fallback, last: lastSets[openIndex] ?? null };
  return [...warmDone, ...warmPlanned, ...done, ...planned, open];
}

/** The work sets planned for an exercise: its target's sets, a timed exercise's rounds, else as many as last time (0 without any). */
export function plannedSets(kind: ExerciseKind, target: Target | null, lastSets: readonly SetValues[], rounds: number): number {
  if (target) return target.sets;
  return kind === 'timed' ? rounds : lastSets.length;
}

export interface Progress {
  /** Logged work sets. */
  logged: number;
  planned: number;
  /** The logged work sets reach the planned ones; never without a plan. */
  done: boolean;
}

export function progressOf(sets: readonly { warmup?: boolean }[], planned: number): Progress {
  const logged = sets.filter((s) => !s.warmup).length;
  return { logged, planned, done: planned > 0 && logged >= planned };
}

/** All logged work sets against all planned ones, for the session's header; an exercise without planned sets counts its logged ones as planned. */
export function sessionProgress(list: readonly Progress[]): { logged: number; planned: number } {
  return list.reduce((sum, p) => ({ logged: sum.logged + p.logged, planned: sum.planned + (p.planned || p.logged) }), { logged: 0, planned: 0 });
}

/** Set values as input texts, for filling in the inputs. */
export function toInput(values: SetValues | null): SetInput {
  if (!values) return EMPTY_INPUT;
  return {
    reps: values.reps === null ? '' : String(values.reps),
    weight: values.weightKg === null ? '' : num(values.weightKg),
    distance: values.distance === null ? '' : num(values.distance),
    duration: values.durationSeconds === null ? '' : formatSetDuration(values.durationSeconds),
  };
}

/** Local `HH:mm` of an ISO instant. */
export function clockTime(iso: string): string {
  const d = new Date(iso);
  return `${two(d.getHours())}:${two(d.getMinutes())}`;
}

/** Whole minutes from `startedAt` until `now`, for a running session (0 before its start). */
export function runningMinutes(startedAt: string, now: Date): number {
  return Math.max(0, Math.floor((now.getTime() - new Date(startedAt).getTime()) / 60000));
}

/** The ISO instant of a local date (`yyyy-mm-dd`) and time (`HH:mm`). */
export function localInstant(date: string, time: string): string {
  return new Date(`${date}T${time}:00`).toISOString();
}
