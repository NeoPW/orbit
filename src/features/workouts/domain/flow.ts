// What a running session shows and does next (see openspec workouts: focus view, session list, rest timer), as pure
// functions of the session's exercises and last time.

import type { ExerciseKind, PlanEntry } from '../../../core/db/schema.ts';
import { exerciseHint, nextInGroup, nextInPlan, supersetGroups, suggest } from './plans.ts';
import { formatSet, plannedSets, progressOf, setRows, type LastTime, type Progress, type SetRow, type SetValues } from './sessions.ts';
import { restSecondsOf, timingOf } from './workouts.ts';

export type LoggedSet = SetValues & { warmup?: boolean; createdAt?: string };

export interface FlowExercise {
  /** The session exercise's id. */
  id: string;
  name: string;
  kind: ExerciseKind;
  plan: PlanEntry | null;
  restSeconds: number | null;
  holdSeconds: number | null;
  rounds: number | null;
  switchSeconds: number | null;
  sets: LoggedSet[];
}

export interface ExerciseState<E extends FlowExercise = FlowExercise> {
  exercise: E;
  last: LastTime | null;
  rows: SetRow<E['sets'][number]>[];
  progress: Progress;
  /** The row the next set is logged from. */
  current: Exclude<SetRow, { kind: 'done' }>;
  hint: string | null;
}

export function exerciseState<E extends FlowExercise>(exercise: E, last: LastTime | null): ExerciseState<E> {
  const target = exercise.plan?.target ?? null;
  const lastSets = last?.sets ?? [];
  const suggested = target ? suggest(exercise.kind, target, lastSets) : null;
  const rows = setRows<E['sets'][number]>(lastSets, exercise.sets, target ? { target, suggested } : null);
  const progress = progressOf(exercise.sets, plannedSets(exercise.kind, target, lastSets, timingOf(exercise).rounds));
  const open = rows.filter((r): r is Exclude<SetRow, { kind: 'done' }> => r.kind !== 'done');
  // Warm-ups come first until work has started; the open row always exists.
  const current = (progress.logged === 0 ? open[0] : open.find((r) => !r.warmup)) ?? open.at(-1)!;
  return { exercise, last, rows, progress, current, hint: exerciseHint(exercise.kind, target, lastSets) };
}

/** The session's exercises in superset groups. */
export function groupsOf<E extends FlowExercise>(states: readonly ExerciseState<E>[]): ExerciseState<E>[][] {
  return supersetGroups(states, (s) => s.exercise.plan?.supersetNext ?? false);
}

const flags = (states: readonly ExerciseState[]) => states.map((s) => ({ id: s.exercise.id, done: s.progress.done }));

/** The exercise the latest set belongs to, while it is not done: the one the list shows expanded. */
export function currentExercise(states: readonly ExerciseState[]): string | null {
  let latest: { id: string; at: string; done: boolean } | null = null;
  for (const state of states) {
    for (const set of state.exercise.sets) {
      const at = set.createdAt ?? '';
      if (!latest || at >= latest.at) latest = { id: state.exercise.id, at, done: state.progress.done };
    }
  }
  return latest && !latest.done ? latest.id : null;
}

/** The next exercise after `from` that still has sets to do. */
export function upNext<E extends FlowExercise>(states: readonly ExerciseState<E>[], from: string): ExerciseState<E> | null {
  const next = nextInPlan(flags(states), from);
  return states.find((s) => s.exercise.id === next?.id) ?? null;
}

/** The alert at the end of a rest: the exercise and set that come next, with its suggestion and last time. */
export function restAlert(state: ExerciseState | null): { title: string; body: string } {
  if (!state) return { title: 'Rest over', body: 'All planned sets are done' };
  const { exercise, current } = state;
  const target = exercise.plan?.target;
  const set = current.warmup ? `warm-up ${current.index + 1}` : `set ${current.index + 1}`;
  const failure = target?.toFailure && !current.warmup && current.index === target.sets - 1;
  const parts = [
    failure ? 'to failure' : current.suggestion ? formatSet(exercise.kind, current.suggestion, null) : null,
    current.last ? `last time ${formatSet(exercise.kind, current.last, null)}` : null,
  ].filter(Boolean);
  return { title: `Rest over — ${exercise.name}, ${set}`, body: parts.join(' · ') || 'Time for the next set' };
}

export interface AfterSet {
  /** The countdown to start, if any. */
  rest: { seconds: number; next: string | null; nextName?: string; title: string; body: string } | null;
  /** The exercise the focus view goes on to; null to stay. */
  goTo: string | null;
}

/**
 * What follows logging a set of the exercise `id`, with `states` including it: a warm-up or timed set starts nothing;
 * inside a superset there is no rest and the next member comes; else a rest that announces what comes next.
 */
export function afterSet(states: readonly ExerciseState[], id: string, warmup: boolean): AfterSet {
  const state = states.find((s) => s.exercise.id === id);
  if (!state || warmup || state.exercise.kind === 'timed') return { rest: null, goTo: null };
  const group = groupsOf(states).find((g) => g.some((s) => s.exercise.id === id)) ?? [state];
  const { rest, goTo } = nextInGroup(flags(group), id);
  if (!rest) return { rest: null, goTo };
  const next = states.find((s) => s.exercise.id === goTo) ?? (state.progress.done ? upNext(states, id) : state);
  return { rest: { seconds: restSecondsOf(state.exercise), next: next?.exercise.id ?? null, nextName: next?.exercise.name, ...restAlert(next) }, goTo };
}
