import { addDays } from './today.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "7 Nov". */
export function dayMonth(date: string): string {
  const match = /^\d{4}-(\d{2})-(\d{2})/.exec(date);
  if (!match) throw new Error(`Not a calendar date: ${date}`);
  return `${Number(match[2])} ${MONTHS[Number(match[1]) - 1]}`;
}

/** "7 Nov", with the year when it is not the year of `today` ("7 Nov 2025"). */
export function shortDate(date: string, today: string): string {
  const year = date.slice(0, 4);
  return year === today.slice(0, 4) ? dayMonth(date) : `${dayMonth(date)} ${year}`;
}

/** "Today", "Tomorrow", "Yesterday", otherwise as `shortDate`. */
export function friendlyDate(date: string, today: string): string {
  const day = date.slice(0, 10);
  if (day === today) return 'Today';
  if (day === addDays(today, 1)) return 'Tomorrow';
  if (day === addDays(today, -1)) return 'Yesterday';
  return shortDate(day, today);
}

/** A friendly date inside a sentence: "today", but "7 Nov" as it is. */
export function midSentence(text: string): string {
  return text.replace(/^(Today|Tomorrow|Yesterday)$/, (word) => word.toLowerCase());
}
