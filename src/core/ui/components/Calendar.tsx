import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { formatDate } from '../../dates/format.ts';
import { addDays, useToday } from '../../dates/today.ts';
import { IconButton } from './Button.tsx';
import fieldStyles from './Field.module.css';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/** First day of the month of `date`, and the same month moved by `months`, as `yyyy-mm-01`. */
function monthStart(date: string, months = 0): string {
  const [y, m] = date.split('-').map(Number) as [number, number];
  const index = y * 12 + (m - 1) + months;
  return `${String(Math.floor(index / 12)).padStart(4, '0')}-${String((index % 12) + 1).padStart(2, '0')}-01`;
}

/** The 6 weeks (Monday first) that show the month starting at `first`. */
function monthGrid(first: string): string[] {
  const [y, m] = first.split('-').map(Number) as [number, number];
  const weekday = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // 0 = Monday
  const start = addDays(first, -weekday);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export interface CalendarProps extends Omit<ComponentProps<'div'>, 'onChange' | 'children'> {
  /** The chosen date `yyyy-mm-dd`, whose month is shown first. */
  value: string | null;
  onPick: (date: string) => void;
}

/** One month, Monday first. The caller puts it in a popover or a bottom sheet; further props go to its element. */
export function Calendar({ value, onPick, className = fieldStyles.calendarSheet, ...rest }: CalendarProps) {
  const today = useToday();
  const [shown, setShown] = useState(() => monthStart(value ?? today));
  const [year, month] = shown.split('-').map(Number) as [number, number];

  return (
    <div {...rest} className={className}>
      <div className={fieldStyles.calendarHead}>
        <IconButton label="Previous month" icon={<ChevronLeft />} tooltip="none" onClick={() => setShown(monthStart(shown, -1))} />
        <span aria-live="polite">
          {MONTHS[month - 1]} {year}
        </span>
        <IconButton label="Next month" icon={<ChevronRight />} tooltip="none" onClick={() => setShown(monthStart(shown, 1))} />
      </div>
      <div className={fieldStyles.grid}>
        {WEEKDAYS.map((name) => (
          <span key={name} className={fieldStyles.weekday} aria-hidden="true">
            {name}
          </span>
        ))}
        {monthGrid(shown).map((date) => {
          const inMonth = date.slice(0, 7) === shown.slice(0, 7);
          return (
            <button
              key={date}
              type="button"
              className={fieldStyles.day}
              style={inMonth ? undefined : { opacity: 0.4 }}
              data-today={date === today}
              aria-pressed={date === value}
              aria-label={formatDate(date)}
              onClick={() => onPick(date)}
            >
              {Number(date.slice(8, 10))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
