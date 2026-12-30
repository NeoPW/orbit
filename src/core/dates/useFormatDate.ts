import { formatDate } from './format.ts';

/** How a single date reads on the screen: `dd-mm-yyyy`. */
export function useFormatDate(): (date: string) => string {
  return formatDate;
}

/** As `useFormatDate`, for ranges and beside a text that already names the day. */
export function useFormatDay(): (date: string) => string {
  return formatDate;
}
