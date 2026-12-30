import { describe, expect, it, vi } from 'vitest';
import { backTarget, handleBack } from './back-button.ts';
import { pushBackLayer } from './back-layers.ts';

describe('backTarget', () => {
  it('leaves the app from Home only', () => {
    expect(backTarget({ name: 'home' }, 3)).toEqual({ kind: 'background' });
  });

  it('goes to Home from the other tabs without retracing them', () => {
    for (const name of ['today', 'workouts', 'settings'] as const) {
      expect(backTarget({ name }, 2)).toEqual({ kind: 'replace', route: { name: 'home' } });
    }
  });

  it('returns a detail screen to where it was opened from, else to its parent', () => {
    expect(backTarget({ name: 'task', id: 't' }, 1, '/home')).toEqual({ kind: 'back' });
    expect(backTarget({ name: 'task', id: 't' }, 0)).toEqual({ kind: 'replace', route: { name: 'home' } });
    expect(backTarget({ name: 'exercise-history', id: 'x' }, 0)).toEqual({ kind: 'replace', route: { name: 'workouts' } });
  });

  it('goes from the focus view to the session list', () => {
    const route = { name: 'workout-exercise', id: 's', entry: 'e' } as const;
    expect(backTarget(route, 2, '/workouts/sessions/s')).toEqual({ kind: 'back' });
    expect(backTarget(route, 1, '/today')).toEqual({ kind: 'replace', route: { name: 'workout-session', id: 's' } });
  });

  it('goes from the summary of a just finished workout to Workouts', () => {
    const summary = { name: 'workout-summary', id: 's' } as const;
    expect(backTarget(summary, 2, '/workouts/sessions/s')).toEqual({ kind: 'replace', route: { name: 'workouts' } });
    expect(backTarget(summary, 1, '/workouts')).toEqual({ kind: 'back' });
    expect(backTarget(summary, 2, '/workouts/exercises/x')).toEqual({ kind: 'back' });
  });

  it('returns from editing a finished session to its summary', () => {
    expect(backTarget({ name: 'workout-session', id: 's' }, 2, '/workouts/sessions/s/summary')).toEqual({ kind: 'back' });
  });
});

describe('handleBack', () => {
  it('closes the open layer and stays on the screen', () => {
    const close = vi.fn();
    const toBackground = vi.fn();
    const remove = pushBackLayer(close);
    handleBack(toBackground);
    remove();
    expect(close).toHaveBeenCalledOnce();
    expect(toBackground).not.toHaveBeenCalled();
  });
});
