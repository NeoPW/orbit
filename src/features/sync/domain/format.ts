import { localToday } from '../../../core/dates/deadline.ts';
import { formatDate } from '../../../core/dates/format.ts';

const two = (n: number) => String(n).padStart(2, '0');

/** `dd-mm-yyyy HH:mm` in the device's local time; `formatDay` changes how the date reads. */
export function formatDateTime(value: Date | string, formatDay: (date: string) => string = formatDate): string {
  const d = typeof value === 'string' ? new Date(value) : value;
  return `${formatDay(localToday(d))} ${two(d.getHours())}:${two(d.getMinutes())}`;
}
