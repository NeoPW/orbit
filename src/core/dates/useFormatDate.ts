import { useIsPhone } from '../ui/useIsPhone.ts';
import { formatDate } from './format.ts';
import { friendlyDate, shortDate } from './friendly.ts';
import { useToday } from './today.ts';

/** How a single date reads: "Today" or "7 Nov" on the phone, `dd-mm-yyyy` elsewhere. */
export function useFormatDate(): (date: string) => string {
  const isPhone = useIsPhone();
  const today = useToday();
  return isPhone ? (date) => friendlyDate(date, today) : formatDate;
}

/** As `useFormatDate`, but never "Today": for ranges and beside a text that already names the day. */
export function useFormatDay(): (date: string) => string {
  const isPhone = useIsPhone();
  const today = useToday();
  return isPhone ? (date) => shortDate(date, today) : formatDate;
}
