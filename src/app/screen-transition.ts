import type { Route } from '../core/routing/routes.ts';

/** How the phone shows a new screen: sliding in (deeper), sliding back, a short fade (tabs) or at once. */
export type Transition = 'forward' | 'back' | 'fade' | 'none';

export interface ShownScreen {
  route: Route;
  /** Position of its history entry. */
  index: number;
}

/** 0 for the tabs and other top-level screens, more for what is opened on top of them. */
function depth(route: Route): number {
  switch (route.name) {
    case 'home':
    case 'today':
    case 'workouts':
    case 'plan':
    case 'review':
    case 'stats':
    case 'settings':
      return 0;
    case 'workout-exercise':
      return 2;
    default:
      return 1;
  }
}

export function screenTransition(from: ShownScreen, to: ShownScreen): Transition {
  if (depth(to.route) === 0) {
    if (depth(from.route) === 0) return from.route.name === to.route.name ? 'none' : 'fade';
    return to.index < from.index ? 'back' : 'fade';
  }
  if (to.index !== from.index) return to.index > from.index ? 'forward' : 'back';
  // The entry was replaced: finishing a workout, or a screen put in place of another.
  if (to.route.name === 'workout-summary' && from.route.name !== to.route.name) return 'forward';
  return depth(to.route) < depth(from.route) ? 'back' : 'none';
}
