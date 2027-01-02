import { AREAS, type Area, type Experiment } from './types.ts';

/** The ids that are on, in the order of the experiments. */
export type Selection = readonly string[];

/** Keeps known ids, at most one per area (the first wins). */
export function cleanSelection(all: readonly Experiment[], ids: unknown): Selection {
  if (!Array.isArray(ids)) return [];
  const areas = new Set<Area>();
  return all
    .filter((experiment) => {
      if (!ids.includes(experiment.id) || areas.has(experiment.area)) return false;
      areas.add(experiment.area);
      return true;
    })
    .map((experiment) => experiment.id);
}

/** Turns one experiment on for its area, or the original (`null`). */
export function choose(all: readonly Experiment[], selection: Selection, area: Area, id: string | null): Selection {
  const others = selection.filter((other) => all.find((e) => e.id === other)?.area !== area);
  return cleanSelection(all, id === null ? others : [...others, id]);
}

/** The areas that have experiments, each with its experiments. */
export function byArea(all: readonly Experiment[]): { area: Area; experiments: Experiment[] }[] {
  return AREAS.map((area) => ({ area, experiments: all.filter((e) => e.area === area) })).filter((group) => group.experiments.length > 0);
}
