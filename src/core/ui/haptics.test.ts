import { describe, expect, it, vi } from 'vitest';
import { vibrateTouch } from '../../platform/notify.ts';
import { successFeedback, tapFeedback } from './haptics.ts';

vi.mock('../../platform/notify.ts', () => ({ vibrateTouch: vi.fn(() => Promise.reject(new Error('no vibrator'))) }));

describe('haptics', () => {
  it('buzzes briefly and ignores a failing vibrator', async () => {
    expect(() => tapFeedback()).not.toThrow();
    successFeedback();
    await Promise.resolve();
    expect(vi.mocked(vibrateTouch).mock.calls).toEqual([[10], [20]]);
  });
});
