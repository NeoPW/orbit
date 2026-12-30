import { beforeEach, describe, expect, it } from 'vitest';
import { restLeft, startRest } from '../domain/timers.ts';
import { applyRestActions, getTimers, setRest, type RestAction } from './workout-timers.ts';

const t = (m: number, s: number) => new Date(2026, 10, 24, 18, m, s).getTime();

describe('workout notification actions', () => {
  // Ends at 18:06:30.
  const rest = startRest('s1', 'bench', 90, t(5, 0));
  const tap = (action: RestAction['action']): RestAction => ({ action, timer: JSON.stringify(rest) });

  beforeEach(() => setRest(rest));

  it('gives more rest while locked', () => {
    expect(applyRestActions([tap('more')], t(5, 30))).toEqual([{ exerciseId: 'bench', seconds: 105 }]);
    expect(getTimers().rest?.endsAt).toBe(t(6, 45));
  });

  it('adds up two taps', () => {
    expect(applyRestActions([tap('more'), tap('more')], t(5, 30))).toEqual([{ exerciseId: 'bench', seconds: 120 }]);
    expect(getTimers().rest?.endsAt).toBe(t(7, 0));
  });

  it('brings back a countdown the app closed meanwhile', () => {
    setRest(null);
    applyRestActions([tap('more')], t(6, 35));
    expect(restLeft(getTimers().rest!, t(6, 35))).toBe(10000);
  });

  it('skips the countdown', () => {
    expect(applyRestActions([tap('skip')], t(5, 30))).toEqual([]);
    expect(getTimers().rest).toBeNull();
  });

  it('leaves a newer countdown alone', () => {
    const newer = startRest('s1', 'bench', 90, t(6, 0));
    setRest(newer);
    applyRestActions([tap('skip')], t(6, 1));
    expect(getTimers().rest).toEqual(newer);
  });
});
