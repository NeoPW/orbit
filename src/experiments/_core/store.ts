import { useSyncExternalStore } from 'react';
import { PHONE_QUERY, useIsPhone } from '../../core/ui/useIsPhone.ts';
import { EXPERIMENTS } from './registry.ts';
import { choose, cleanSelection, type Selection } from './selection.ts';
import type { Area, Experiment } from './types.ts';

/** localStorage key, also read by the inline script in index.html before React starts: `{ on: string[], ground: string | null }`. */
const KEY = 'orbit-experiments';

/** On until something else was chosen on this device. */
const DEFAULT_ON: Selection = ['paper', 'dock', 'dial', 'roadmap', 'immersion', 'continuity'];

const listeners = new Set<() => void>();
let selection: Selection = read();

function read(): Selection {
  try {
    const stored = globalThis.localStorage?.getItem(KEY);
    return cleanSelection(EXPERIMENTS, stored ? (JSON.parse(stored) as { on?: unknown }).on : DEFAULT_ON);
  } catch {
    return [];
  }
}

const isOn = (experiment: Experiment) => selection.includes(experiment.id);

/** Sets `data-exp-<id>` on `<html>` for what is on; never in the phone layout, which keeps its design. */
function applyAttributes(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isPhone = window.matchMedia(PHONE_QUERY).matches;
  for (const experiment of EXPERIMENTS) root.toggleAttribute(`data-exp-${experiment.id}`, isOn(experiment) && !isPhone);
  // The inline colour from index.html only covers the time until the styles are there.
  root.style.removeProperty('background');
}

/** Keeps the choice on this device, with the ground index.html paints before the app is drawn. */
function save(): void {
  const ground = EXPERIMENTS.find((e) => isOn(e) && e.ground)?.ground ?? null;
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify({ on: selection, ground }));
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
}

/** Applies the stored choice, and again when the window becomes or stops being phone-sized. */
export function startExperiments(): void {
  save();
  applyAttributes();
  window.matchMedia(PHONE_QUERY).addEventListener('change', applyAttributes);
}

/** Turns an experiment on for its area, or the original design with null. Kept on this device only. */
export function chooseExperiment(area: Area, id: string | null): void {
  selection = choose(EXPERIMENTS, selection, area, id);
  save();
  applyAttributes();
  for (const listener of [...listeners]) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The ids that are chosen, also while the phone layout ignores them. */
export function useSelection(): Selection {
  return useSyncExternalStore(subscribe, () => selection);
}

const NONE: Experiment[] = [];

/** The experiments in effect; none in the phone layout. */
export function useActiveExperiments(): Experiment[] {
  const ids = useSelection();
  return useIsPhone() ? NONE : EXPERIMENTS.filter((e) => ids.includes(e.id));
}
