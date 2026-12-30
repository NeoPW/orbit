import { formatDate } from '../../../core/dates/format.ts';
import { addDays } from '../../../core/dates/today.ts';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

/** The first Monday after `today` (`yyyy-mm-dd`). */
export function nextMonday(today: string): string {
  return addDays(today, 7 - ((weekdayOf(today) + 6) % 7));
}

/** A date with its weekday, as "Mon 04-01-2027"; `format` changes how the date reads. */
export function dayLabel(date: string, format: (date: string) => string = formatDate): string {
  return `${WEEKDAYS[weekdayOf(date)]} ${format(date)}`;
}
