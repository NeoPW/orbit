import { describe, expect, it } from 'vitest';
import { screenTransition } from './screen-transition.ts';

const home = { route: { name: 'home' }, index: 0 } as const;
const task = { route: { name: 'task', id: 't' }, index: 1 } as const;
const list = { route: { name: 'workout-session', id: 's' }, index: 1 } as const;

describe('screenTransition', () => {
  it('slides into a detail screen and back out', () => {
    expect(screenTransition(home, task)).toBe('forward');
    expect(screenTransition(task, home)).toBe('back');
  });

  it('fades between tabs, also when a tab is picked on a detail screen', () => {
    expect(screenTransition(home, { route: { name: 'today' }, index: 0 })).toBe('fade');
    expect(screenTransition(task, { route: { name: 'workouts' }, index: 1 })).toBe('fade');
  });

  it('judges a replaced entry by the screens', () => {
    expect(screenTransition(list, { route: { name: 'workout-summary', id: 's' }, index: 1 })).toBe('forward');
    expect(screenTransition({ route: { name: 'workout-exercise', id: 's', entry: 'e' }, index: 1 }, list)).toBe('back');
  });
});
