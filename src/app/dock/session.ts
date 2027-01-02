import { formatElapsed, formatOvertime, workedMs, type SessionClock } from '../../features/timer/domain/timer.ts';

export interface SessionReadout {
  /** The worked time, `m:ss` or `h:mm:ss`. */
  time: string;
  /** "+2:10" once the time limit is over. */
  over: string | null;
  /** Worked share of the time limit, 0 to 100; null without a limit. */
  percent: number | null;
}

/** What the dock shows of a session's time. */
export function sessionReadout(session: SessionClock, limitMinutes: number | null, now: Date): SessionReadout {
  const worked = workedMs(session, now);
  return {
    time: formatElapsed(worked),
    over: formatOvertime(worked, limitMinutes),
    percent: limitMinutes ? Math.min(100, Math.round((worked / (limitMinutes * 60_000)) * 100)) : null,
  };
}

/** The second line of the session: its state when it stands still, and its project unless that is the title already. */
export function sessionSubline(title: string, projectName: string | null, paused: boolean): string {
  return [paused ? 'Paused' : null, projectName === title ? null : projectName].filter(Boolean).join(' · ');
}
