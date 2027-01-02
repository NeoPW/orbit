import type { Section } from '../../core/routing/routes.ts';
import home from './pictures/home.webp';
import plan from './pictures/plan.webp';
import review from './pictures/review.webp';
import settings from './pictures/settings.webp';
import stats from './pictures/stats.webp';

/** The darkened photographs, made by make-pictures.py. The ids are also the values of `data-sky` in observatory.css. */
export const PICTURES = [
  { id: 'home', src: home },
  { id: 'plan', src: plan },
  { id: 'review', src: review },
  { id: 'stats', src: stats },
  { id: 'settings', src: settings },
] as const;

export type SkyId = (typeof PICTURES)[number]['id'];

/** The picture of a destination; Home's for a place without its own. */
export function skyOf(section: Section | null): SkyId {
  return PICTURES.find(({ id }) => id === section)?.id ?? 'home';
}
