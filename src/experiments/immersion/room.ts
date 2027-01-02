import { formatElapsed, formatOvertime, overtimeMs } from '../../features/timer/domain/timer.ts';

/** Without a limit, every completed stretch of this length leaves a band. */
export const BAND_MINUTES = 25;
/** Height of a band in percent of the window, until the stack would not fit any more. */
const BAND_HEIGHT = 10;

/** What the window shows of a session. */
export interface Room {
  /** `open`: no limit; `within` the limit; `over` it. */
  state: 'open' | 'within' | 'over';
  time: string;
  /** The worked share of the limit, 0 to 1. */
  level: number;
  /** What is left or over; null without a limit. */
  edge: string | null;
  /** Completed bands, and the height of each in percent of the window. */
  bands: number;
  bandHeight: number;
}

/** The room for the worked milliseconds and the limit in minutes. Whole seconds, so the two times always add up to the limit. */
export function roomOf(workedMs: number, limitMinutes: number | null): Room {
  const worked = Math.floor(Math.max(0, workedMs) / 1000) * 1000;
  const time = formatElapsed(worked);
  if (limitMinutes === null) {
    const bands = Math.floor(worked / (BAND_MINUTES * 60_000));
    return { state: 'open', time, level: 0, edge: null, bands, bandHeight: Math.min(BAND_HEIGHT, 100 / Math.max(1, bands)) };
  }
  const limit = limitMinutes * 60_000;
  const over = overtimeMs(worked, limitMinutes) !== null;
  const level = Math.min(1, worked / limit);
  return {
    state: over ? 'over' : 'within',
    time,
    level,
    edge: over ? `${formatOvertime(worked, limitMinutes)} over ${limitMinutes} min` : `${formatElapsed(limit - worked)} left`,
    bands: 0,
    bandHeight: 0,
  };
}

/** What keeps the controls on screen although nobody moves. */
export interface Holds {
  paused: boolean;
  reducedMotion: boolean;
  /** A dialog, menu or the custom limit form is open. */
  open: boolean;
  keyboardFocus: boolean;
}

/** Whether the controls may fade after a while without activity. */
export function mayFade(holds: Holds): boolean {
  return !holds.paused && !holds.reducedMotion && !holds.open && !holds.keyboardFocus;
}
