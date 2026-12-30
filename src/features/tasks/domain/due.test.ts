import { describe, expect, it } from 'vitest';
import { dayLabel, nextMonday } from './due.ts';

describe('due dates', () => {
  it('next week is the first Monday after today', () => {
    expect(nextMonday('2026-12-28')).toBe('2027-01-04'); // a Monday
    expect(nextMonday('2026-12-30')).toBe('2027-01-04');
    expect(nextMonday('2027-01-03')).toBe('2027-01-04'); // a Sunday
  });

  it('labels a date with its weekday', () => {
    expect(dayLabel('2026-12-30')).toBe('Wed 30-12-2026');
  });
});
