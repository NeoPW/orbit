import { useSyncExternalStore } from 'react';
import type { SetInput } from '../domain/sessions.ts';

// The values typed for sets that are not logged yet, shared by the exercise list, the focus view and the value
// sheet. Kept in memory only: nothing is half-saved, and a field without a draft shows its suggestion.

export type Drafts = Readonly<Record<string, Partial<SetInput>>>;

/** A row of a session exercise: warm-up rows have their own indexes. */
export function rowKey(sessionExerciseId: string, row: { index: number; warmup?: boolean }): string {
  return `${sessionExerciseId}:${row.warmup ? 'w' : ''}${row.index}`;
}

let drafts: Drafts = {};
const listeners = new Set<() => void>();

function set(next: Drafts): void {
  drafts = next;
  for (const listener of listeners) listener();
}

export function getDrafts(): Drafts {
  return drafts;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setDraft(key: string, values: Partial<SetInput>): void {
  set({ ...drafts, [key]: { ...drafts[key], ...values } });
}

/** "Same for all sets": the values for every one of the rows. */
export function setDrafts(keys: readonly string[], values: Partial<SetInput>): void {
  set({ ...drafts, ...Object.fromEntries(keys.map((key) => [key, { ...drafts[key], ...values }])) });
}

export function clearDraft(key: string): void {
  if (!(key in drafts)) return;
  set(Object.fromEntries(Object.entries(drafts).filter(([k]) => k !== key)));
}

/** The current drafts; re-renders on every change. */
export function useDrafts(): Drafts {
  return useSyncExternalStore(subscribe, getDrafts, getDrafts);
}
