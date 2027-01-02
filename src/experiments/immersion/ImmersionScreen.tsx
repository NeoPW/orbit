import { ArrowLeft, CircleCheck, Pause, Play, Timer, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { withShortcut } from '../../app/shortcuts/keys.ts';
import { focusModeRequest } from '../../app/shortcuts/requests.ts';
import { useScreenShortcuts } from '../../app/shortcuts/screen-keys.ts';
import { useServices } from '../../app/services.ts';
import { useNow } from '../../core/dates/today.ts';
import { useLiveQuery } from '../../core/db/live.ts';
import { navigate } from '../../core/routing/useRoute.ts';
import { Button, IconButton } from '../../core/ui/components/Button.tsx';
import { EmptyState } from '../../core/ui/components/EmptyState.tsx';
import { setTimerLimit } from '../../features/timer/data/timer-repository.ts';
import { getTimerView, type TimerView } from '../../features/timer/data/timer-view.ts';
import { stepLimit, workedMs } from '../../features/timer/domain/timer.ts';
import { TimeLimit } from '../../features/timer/ui/TimeLimit.tsx';
import { useSessionActions } from '../../features/timer/ui/useSessionActions.tsx';
import styles from './ImmersionScreen.module.css';
import { roomOf } from './room.ts';
import { reducedMotion, useQuiet } from './useQuiet.ts';

/** Back to the previous screen; the timer keeps running. */
function leave() {
  if (window.history.length > 1) window.history.back();
  else navigate({ name: 'home' });
}

/** Focus mode as a room in the project's colour that fills up with the session's time. */
export function ImmersionScreen() {
  const view = useLiveQuery(getTimerView, []);
  if (view === undefined) return null;
  return view === null ? <EmptyRoom /> : <Session view={view} />;
}

function EmptyRoom() {
  useScreenShortcuts((match) => {
    if (match.action === 'focus-leave') leave();
  });
  return (
    <div className={`${styles.room} ${styles.empty}`}>
      <EmptyState icon={Timer} text="No timer running" action={<Button onClick={() => navigate({ name: 'home' })}>Go to Home</Button>} />
    </div>
  );
}

function Session({ view }: { view: TimerView }) {
  const actions = useSessionActions(view, leave);
  const { db } = useServices();
  const { timer } = view;
  const paused = timer.pausedAt !== null;
  const controls = useRef<HTMLDivElement>(null);
  const quiet = useQuiet(paused, controls);
  const openLimit = useRef<(() => void) | null>(null);
  const setOpener = useCallback((open: () => void) => {
    openLimit.current = open;
  }, []);
  const setLimit = (minutes: number | null) => void setTimerLimit(db, () => new Date(), minutes);

  // The same keys as the original focus mode; none fires while a dialog is open.
  useScreenShortcuts((match) => {
    if (match.action === 'focus-leave') leave();
    else if (match.action === 'focus-toggle') (paused ? actions.resume : actions.pause)();
    else if (match.action === 'focus-complete') actions.askComplete();
    else if (match.action === 'focus-discard') actions.askDiscard();
    else if (match.action === 'focus-limit') openLimit.current?.();
    else if (match.action === 'focus-limit-up' || match.action === 'focus-limit-down') {
      setLimit(stepLimit(timer.plannedMinutes, workedMs(timer, new Date()), match.action === 'focus-limit-up' ? 5 : -5));
    }
  });

  // "Complete" and "Set time limit" from the command palette.
  useEffect(
    () =>
      focusModeRequest.subscribe((what) => {
        if (what === 'complete') actions.askComplete();
        else openLimit.current?.();
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const project = view.projectName !== view.title ? view.projectName : null;
  return (
    <>
      <RoomOfSession view={view} quiet={quiet}>
        <div ref={controls} className={styles.controls}>
          <header className={styles.top}>
            <Button variant="ghost" icon={<ArrowLeft />} onClick={leave}>
              Leave focus mode (Esc)
            </Button>
          </header>
          <div className={styles.foot}>
            {(project || view.notes) && (
              <section className={styles.notes} aria-label="Notes">
                {project && <h2>{project}</h2>}
                {view.notes && <p>{view.notes}</p>}
              </section>
            )}
            <div className={styles.actions}>
              <Button
                variant="primary"
                icon={paused ? <Play /> : <Pause />}
                onClick={paused ? actions.resume : actions.pause}
                title={withShortcut(paused ? 'Resume' : 'Pause', 'focus-toggle')}
              >
                {paused ? 'Resume' : 'Pause'}
              </Button>
              <Button icon={<CircleCheck />} onClick={actions.askComplete} title={withShortcut('Complete', 'focus-complete')}>
                Complete
              </Button>
              <TimeLimit minutes={timer.plannedMinutes} onChange={setLimit} onOpener={setOpener} />
              <IconButton
                className={styles.discard}
                label={withShortcut('Discard', 'focus-discard')}
                icon={<Trash2 />}
                onClick={actions.askDiscard}
              />
            </div>
          </div>
        </div>
      </RoomOfSession>
      {actions.dialogs}
    </>
  );
}

/** The part that follows the clock, once a second: level or bands, title and worked time. The controls lie on top. */
function RoomOfSession({ view, quiet, children }: { view: TimerView; quiet: boolean; children: ReactNode }) {
  const { timer } = view;
  const now = useNow(1000);
  const room = roomOf(workedMs(timer, now), timer.plannedMinutes);
  const paused = timer.pausedAt !== null;
  const level = useLevel(room.level, timer.plannedMinutes);
  const style: Record<string, string | number> = { '--chars': Math.max(5, room.time.length) };
  if (view.projectColor) style['--pc'] = view.projectColor;

  return (
    <div className={styles.room} data-state={room.state} data-paused={paused || undefined} data-quiet={quiet || undefined} style={style as CSSProperties}>
      <div aria-hidden="true" className={styles.bands}>
        {Array.from({ length: room.bands }, (_, i) => (
          <div key={i} className={styles.band} style={{ height: `${room.bandHeight}%` }} />
        ))}
      </div>
      <div
        ref={level}
        className={styles.level}
        {...(room.edge !== null && {
          role: 'progressbar',
          'aria-label': 'Session progress',
          'aria-valuenow': Math.round(room.level * 100),
          'aria-valuemin': 0,
          'aria-valuemax': 100,
          'aria-valuetext': room.edge,
        })}
      >
        {room.edge !== null && <span className={`${styles.edge} ${room.edgeAbove ? styles.above : ''}`}>{room.edge}</span>}
      </div>
      <main className={styles.centre}>
        <h1 className={view.title.length > 60 ? styles.long : undefined} title={view.title}>
          {view.title}
        </h1>
        <span className={styles.time} role="timer">
          {room.time}
        </span>
        <span className="visually-hidden" role="status">
          {paused ? 'Paused' : ''}
        </span>
      </main>
      {children}
    </div>
  );
}

/** Places the level with a transform. The clock moves it by less than a pixel, so only a new limit is animated. */
function useLevel(fraction: number, limit: number | null) {
  const element = useRef<HTMLDivElement>(null);
  const shown = useRef<{ limit: number | null; transform: string } | null>(null);
  useLayoutEffect(() => {
    const transform = `translateY(${(1 - fraction) * 100}%)`;
    const before = shown.current;
    shown.current = { limit, transform };
    if (!element.current) return;
    element.current.style.transform = transform;
    if (before && before.limit !== limit && !reducedMotion()) {
      element.current.animate([{ transform: before.transform }, { transform }], { duration: 600, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
    }
  }, [fraction, limit]);
  return element;
}
