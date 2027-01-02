import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';
import type { RouteName, Section } from '../../core/routing/routes.ts';

/** What an experiment redesigns. At most one experiment per area is on, because they replace the same thing. */
export const AREAS = ['look', 'navigation', 'home', 'plan', 'focus', 'motion'] as const;
export type Area = (typeof AREAS)[number];

export const AREA_LABELS: Record<Area, string> = {
  look: 'Look',
  navigation: 'Navigation',
  home: 'Home',
  plan: 'Plan',
  focus: 'Focus mode',
  motion: 'Motion',
};

/** One design idea of the redesign: `src/experiments/<id>/experiment.ts` exports it as default and the registry finds it. */
export interface Experiment {
  /** The folder name; while the experiment is on, `<html>` has the attribute `data-exp-<id>` to scope its CSS. */
  id: string;
  area: Area;
  name: string;
  /** One short sentence for the switcher. */
  description: string;
  icon: LucideIcon;
  /** Colour of the window before the app is drawn; only for a look with its own ground. */
  ground?: string;
  /** Replaces the sidebar. */
  Nav?: ComponentType<{ current: Section | null }>;
  /** Replaces whole screens. */
  screens?: Partial<Record<RouteName, ComponentType>>;
  /** Rendered once inside the shell, on every screen except focus mode: backgrounds, effects. */
  Layer?: ComponentType;
}
