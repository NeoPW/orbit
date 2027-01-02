import { describe, expect, it } from 'vitest';
import { sessionReadout, sessionSubline } from './session.ts';

const now = new Date('2026-09-01T10:10:00Z');
const running = { startedAt: '2026-09-01T10:00:00Z', pausedAt: null, workedSeconds: 300 };

describe('sessionReadout', () => {
  it('adds the running stretch to the earlier ones', () => {
    expect(sessionReadout(running, null, now)).toEqual({ time: '15:00', over: null, percent: null });
  });

  it('stands still while paused and shows the share of the limit', () => {
    expect(sessionReadout({ ...running, pausedAt: '2026-09-01T10:00:00Z' }, 20, now)).toEqual({ time: '5:00', over: null, percent: 25 });
  });

  it('shows the overtime and fills up at the limit', () => {
    expect(sessionReadout(running, 10, now)).toEqual({ time: '15:00', over: '+5:00', percent: 100 });
  });
});

describe('sessionSubline', () => {
  it('names the state and the project, and does not repeat a project session', () => {
    expect(sessionSubline('Write', 'Thesis', true)).toBe('Paused · Thesis');
    expect(sessionSubline('Write', 'Thesis', false)).toBe('Thesis');
    expect(sessionSubline('Thesis', 'Thesis', false)).toBe('');
    expect(sessionSubline('Write', null, false)).toBe('');
  });
});
