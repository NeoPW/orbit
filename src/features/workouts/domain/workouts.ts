import type { ExerciseKind } from '../../../core/db/schema.ts';
import { parseSeconds } from './sessions.ts';

export interface ExerciseErrors {
  name?: string;
  hold?: string;
  rounds?: string;
  switchTime?: string;
  bar?: string;
}

/** Rest after a set when the exercise has none stored, and the range a stored rest is kept in (seconds). */
export const DEFAULT_REST_SECONDS = 90;
export const MIN_REST_SECONDS = 15;
export const MAX_REST_SECONDS = 600;

/** A barbell's weight in kg: until changed, and the range it must be in. */
export const DEFAULT_BAR_KG = 20;
export const MIN_BAR_KG = 5;
export const MAX_BAR_KG = 50;

const BAR_ERROR = `Enter a bar weight from ${MIN_BAR_KG} to ${MAX_BAR_KG} kg`;

/** The bar weight as typed, empty for the default; a comma counts as the decimal point. */
export function parseBar(text: string): { ok: true; barKg: number } | { ok: false; error: string } {
  const clean = text.trim().replace(',', '.');
  if (clean === '') return { ok: true, barKg: DEFAULT_BAR_KG };
  const barKg = /^\d+(\.\d+)?$/.test(clean) ? Number(clean) : NaN;
  return barKg >= MIN_BAR_KG && barKg <= MAX_BAR_KG ? { ok: true, barKg } : { ok: false, error: BAR_ERROR };
}

/** The error of a barbell's weight, if any. */
export function validateBar(barKg: number): ExerciseErrors {
  return barKg >= MIN_BAR_KG && barKg <= MAX_BAR_KG ? {} : { bar: BAR_ERROR };
}

/** A timed exercise's run: hold time, rounds and switch time between holds. */
export interface Timing {
  holdSeconds: number;
  rounds: number;
  switchSeconds: number;
}

export const DEFAULT_TIMING: Timing = { holdSeconds: 30, rounds: 3, switchSeconds: 10 };

/** The exercise's rest time, the default when none is stored. */
export function restSecondsOf(exercise: { restSeconds: number | null }): number {
  return exercise.restSeconds ?? DEFAULT_REST_SECONDS;
}

/** A rest time kept within 15 seconds and 10 minutes. */
export function clampRest(seconds: number): number {
  return Math.min(MAX_REST_SECONDS, Math.max(MIN_REST_SECONDS, Math.round(seconds)));
}

/** A timed exercise's run settings, the defaults for those not stored. */
export function timingOf(exercise: { holdSeconds: number | null; rounds: number | null; switchSeconds: number | null }): Timing {
  return {
    holdSeconds: exercise.holdSeconds ?? DEFAULT_TIMING.holdSeconds,
    rounds: exercise.rounds ?? DEFAULT_TIMING.rounds,
    switchSeconds: exercise.switchSeconds ?? DEFAULT_TIMING.switchSeconds,
  };
}

/** The timing as typed in the exercise form. */
export interface TimingInput {
  hold: string;
  rounds: string;
  switchTime: string;
}

/** The timing of the form, or the errors of its fields. */
export function parseTiming(input: TimingInput): { ok: true; timing: Timing } | { ok: false; errors: ExerciseErrors } {
  const hold = parseSeconds(input.hold);
  const rounds = /^\d+$/.test(input.rounds.trim()) ? Number(input.rounds.trim()) : NaN;
  const switchSeconds = parseSeconds(input.switchTime);
  const errors: ExerciseErrors = {
    ...(hold === null || hold < 1 ? { hold: 'Enter the hold as seconds or m:ss' } : {}),
    ...(!(rounds >= 1 && rounds <= 20) ? { rounds: 'Enter 1 to 20 rounds' } : {}),
    ...(switchSeconds === null ? { switchTime: 'Enter the switch as seconds or m:ss' } : {}),
  };
  if (Object.keys(errors).length > 0 || hold === null || switchSeconds === null) return { ok: false, errors };
  return { ok: true, timing: { holdSeconds: hold, rounds, switchSeconds } };
}

/** The colour of each exercise type (a hue item colour, see core/ui/colors.ts). */
export const KIND_COLORS: Record<ExerciseKind, string> = {
  strength: 'h255',
  bodyweight: 'h140',
  endurance: 'h25',
  timed: 'h300',
};

export interface WorkoutErrors {
  name?: string;
  exercises?: string;
}

/** Names compare ignoring case and surrounding spaces. */
export function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

/** `otherNames` are the names of the other (not deleted) exercises. */
export function validateExercise(name: string, otherNames: string[]): ExerciseErrors {
  if (name.trim() === '') return { name: 'Enter a name' };
  const wanted = normalizeName(name);
  if (otherNames.some((other) => normalizeName(other) === wanted)) return { name: 'An exercise with this name exists' };
  return {};
}

export function validateWorkout(name: string, exerciseIds: string[]): WorkoutErrors {
  return {
    ...(name.trim() === '' ? { name: 'Enter a name' } : {}),
    ...(exerciseIds.length === 0 ? { exercises: 'Add at least one exercise' } : {}),
  };
}

/** Moves the item at `index` one place up; the list is returned unchanged at the top. */
export function moveUp<T>(list: T[], index: number): T[] {
  if (index <= 0 || index >= list.length) return list;
  const copy = [...list];
  [copy[index - 1], copy[index]] = [copy[index]!, copy[index - 1]!];
  return copy;
}

export function moveDown<T>(list: T[], index: number): T[] {
  return index < 0 || index >= list.length - 1 ? list : moveUp(list, index + 1);
}

export function remove<T>(list: T[], index: number): T[] {
  return list.filter((_, i) => i !== index);
}

/** The exercises that are not yet in the workout's list. */
export function addableExercises<T extends { id: string }>(all: T[], exerciseIds: string[]): T[] {
  const used = new Set(exerciseIds);
  return all.filter((exercise) => !used.has(exercise.id));
}
