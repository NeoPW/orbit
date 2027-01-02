import { Check, Pause, Play } from 'lucide-react';
import type { CSSProperties } from 'react';
import { withShortcut, type ShortcutAction } from '../../app/shortcuts/keys.ts';
import { useNow } from '../../core/dates/today.ts';
import { navigate } from '../../core/routing/useRoute.ts';
import type { TimerView } from '../../features/timer/data/timer-view.ts';
import type { SessionActions } from '../../features/timer/ui/useSessionActions.tsx';
import styles from './Dock.module.css';
import { sessionReadout, sessionSubline } from './session.ts';

export interface SessionSegmentProps {
  view: TimerView;
  actions: SessionActions;
  /** P, R and C work on Home only, so only there the tooltips name them. */
  onHome: boolean;
}

/** The session in the dock: what it runs for and its time (opens focus mode), pause or resume, and complete. */
export function SessionSegment({ view, actions, onHome }: SessionSegmentProps) {
  const { timer, title, projectName, projectColor } = view;
  const paused = timer.pausedAt !== null;
  const { time, over, percent } = sessionReadout(timer, timer.plannedMinutes, useNow(1000));
  const subline = sessionSubline(title, projectName, paused);
  const tip = (label: string, action: ShortcutAction) => (onHome ? withShortcut(label, action) : label);
  return (
    <div className={styles.grow}>
      <div
        className={styles.session}
        data-paused={paused || undefined}
        style={projectColor ? ({ '--pc': projectColor } as CSSProperties) : undefined}
        role="group"
        aria-label="Focus session"
      >
        <button
          type="button"
          className={styles.open}
          aria-label={`Open focus mode: ${[title, subline].filter(Boolean).join(', ')}`}
          title={`${title}\nOpen focus mode`}
          onClick={() => navigate({ name: 'focus' })}
        >
          <span className={styles.what}>
            <span className={styles.title}>{title}</span>
            {subline && <span className={styles.subline}>{subline}</span>}
          </span>
          <span className={styles.clock}>
            <span className={styles.time}>{time}</span>
            {over && <span className={styles.over}>{over}</span>}
          </span>
        </button>
        <button
          type="button"
          className={`${styles.round} ${styles.toggle}`}
          aria-label={paused ? 'Resume' : 'Pause'}
          title={paused ? tip('Resume', 'session-resume') : tip('Pause', 'session-pause')}
          onClick={paused ? actions.resume : actions.pause}
        >
          {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        </button>
        <button type="button" className={styles.round} aria-label="Complete" title={tip('Complete', 'session-complete')} onClick={actions.askComplete}>
          <Check aria-hidden="true" />
        </button>
        {percent !== null && <span className={styles.limit} style={{ width: `${percent}%` }} aria-hidden="true" />}
      </div>
    </div>
  );
}
