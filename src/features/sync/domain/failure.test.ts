import { describe, expect, it } from 'vitest';
import type { FailureReason } from '../data/types.ts';
import { needsAttention } from './failure.ts';

const now = new Date('2026-10-05T14:00:00Z');
const failed = (reason: FailureReason, lastSuccess: string | null) => ({
  lastSuccess,
  lastFailure: { at: '2026-10-05T13:59:00Z', reason },
});

describe('needsAttention', () => {
  it('is quiet without a failure', () => {
    expect(needsAttention({ lastSuccess: null, lastFailure: null }, now)).toBe(false);
  });

  it('alarms at once for token, server and schema errors', () => {
    for (const reason of ['token', 'server', 'version'] as const) {
      expect(needsAttention(failed(reason, '2026-10-05T13:00:00Z'), now)).toBe(true);
    }
  });

  it('waits a day before alarming about a missing network', () => {
    expect(needsAttention(failed('offline', '2026-10-04T14:00:00Z'), now)).toBe(false);
    expect(needsAttention(failed('offline', '2026-10-04T13:59:00Z'), now)).toBe(true);
    expect(needsAttention(failed('offline', null), now)).toBe(true);
  });
});
