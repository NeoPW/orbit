import { describe, expect, it } from 'vitest';
import { friendlyDate, midSentence } from './friendly.ts';

describe('friendlyDate', () => {
  const today = '2026-12-31';

  it('names today and the days beside it, also across a year', () => {
    expect(friendlyDate('2026-12-31', today)).toBe('Today');
    expect(friendlyDate('2027-01-01', today)).toBe('Tomorrow');
    expect(friendlyDate('2026-12-30', today)).toBe('Yesterday');
  });

  it('shows day and month, with the year only when it differs', () => {
    expect(friendlyDate('2026-11-07', today)).toBe('7 Nov');
    expect(friendlyDate('2025-11-07', today)).toBe('7 Nov 2025');
  });

  it('is lower case inside a sentence', () => {
    expect(midSentence(friendlyDate(today, today))).toBe('today');
    expect(midSentence('7 Nov')).toBe('7 Nov');
  });
});
