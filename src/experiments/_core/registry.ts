import type { Experiment } from './types.ts';

// Every folder with an experiment.ts is an experiment; adding or removing one touches no shared file.
const modules = import.meta.glob<{ default: Experiment }>('../*/experiment.ts', { eager: true });

export const EXPERIMENTS: readonly Experiment[] = Object.values(modules).map((module) => module.default);
