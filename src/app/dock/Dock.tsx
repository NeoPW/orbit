import { CalendarCheck, CircleCheck, Focus, FolderKanban, NotebookPen, Plus, Search, Target } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { DESTINATIONS, type Destination } from '../destinations.ts';
import { useOpenAppSheet } from '../shortcuts/AppSheets.tsx';
import { withShortcut } from '../shortcuts/keys.ts';
import { launcherRequest, paletteRequest } from '../shortcuts/requests.ts';
import { useLiveQuery } from '../../core/db/live.ts';
import { pathOf, type Section } from '../../core/routing/routes.ts';
import { navigate } from '../../core/routing/useRoute.ts';
import { Menu } from '../../core/ui/components/Menu.tsx';
import { useOutsidePress } from '../../core/ui/components/popover.ts';
import { getTimerView, type TimerView } from '../../features/timer/data/timer-view.ts';
import { useSessionActions } from '../../features/timer/ui/useSessionActions.tsx';
import styles from './Dock.module.css';
import { FocusLauncher } from './FocusLauncher.tsx';
import { SessionSegment } from './SessionSegment.tsx';

function DestinationLink({ entry, selected }: { entry: Destination; selected: boolean }) {
  const Icon = entry.icon;

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    // Let modified clicks (new tab or window) through to the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(entry.route);
  }

  return (
    <a
      href={pathOf(entry.route)}
      className={styles.link}
      aria-current={selected ? 'page' : undefined}
      aria-label={entry.label}
      data-tip={withShortcut(entry.label, entry.shortcut)}
      onClick={onClick}
    >
      <Icon aria-hidden="true" />
    </a>
  );
}

/**
 * The navigation as an upright dock at the left edge, in a slim column of its own so it covers nothing: the
 * destinations, search, "new", and at its end the focus session, or the button that starts one.
 */
export function Dock({ current }: { current: Section | null }) {
  const openSheet = useOpenAppSheet();
  const view = useLiveQuery(getTimerView, []);
  return (
    <div className={styles.place}>
      <nav className={styles.dock} aria-label="Main">
        <ul className={styles.destinations}>
          {DESTINATIONS.map((entry) => (
            <li key={entry.section}>
              <DestinationLink entry={entry} selected={entry.section === current} />
            </li>
          ))}
        </ul>
        <span className={styles.divider} aria-hidden="true" />
        <button type="button" className={styles.round} aria-label="Search" data-tip={withShortcut('Search', 'palette')} onClick={() => paletteRequest.request()}>
          <Search aria-hidden="true" />
        </button>
        <Menu
          label="New"
          trigger={(props) => (
            <button type="button" className={styles.round} aria-label="New" data-tip="New" {...props}>
              <Plus aria-hidden="true" />
            </button>
          )}
          items={[
            { label: withShortcut('Task', 'new-task'), icon: <CircleCheck />, onSelect: () => openSheet('task') },
            { label: 'Project', icon: <FolderKanban />, onSelect: () => openSheet('project') },
            { label: 'Goal', icon: <Target />, onSelect: () => openSheet('goal') },
            { label: 'Habit', icon: <CalendarCheck />, onSelect: () => openSheet('habit') },
            { label: withShortcut('Log work', 'log-work'), icon: <NotebookPen />, onSelect: () => openSheet('log') },
          ]}
        />
        {/* Undefined until it is known whether a session exists: no button that turns into the session. */}
        {view === null && <StartFocus />}
        {view && <Session view={view} onHome={current === 'home'} />}
      </nav>
    </div>
  );
}

function Session({ view, onHome }: { view: TimerView; onHome: boolean }) {
  const actions = useSessionActions(view);
  return (
    <>
      {/* As on Home, something else can be started while the session is paused. */}
      {view.timer.pausedAt !== null && <StartFocus compact />}
      <SessionSegment view={view} actions={actions} onHome={onHome} />
      {actions.dialogs}
    </>
  );
}

/** Opens the launcher beside the dock, as `F` does (see `focusKeyTarget`). */
function StartFocus({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const slot = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const dismiss = useCallback(() => setOpen(false), []);
  useOutsidePress(open, [slot], dismiss);

  useEffect(() => launcherRequest.subscribe(() => setOpen(true)), []);

  return (
    <div
      ref={slot}
      className={styles.slot}
      onBlur={(event) => {
        // Tabbing out closes it; a click on something without focus is the outside press above.
        if (event.relatedTarget instanceof Node && !slot.current?.contains(event.relatedTarget)) dismiss();
      }}
    >
      <button
        ref={button}
        type="button"
        className={compact ? styles.round : `${styles.round} ${styles.start}`}
        aria-label={compact ? 'Focus on something else' : 'Start focus'}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-tip={withShortcut(compact ? 'Focus on something else' : 'Start focus', 'focus-field')}
        onClick={() => setOpen(!open)}
      >
        <Focus aria-hidden="true" />
      </button>
      {open && (
        <FocusLauncher
          onClose={() => {
            setOpen(false);
            button.current?.focus();
          }}
        />
      )}
    </div>
  );
}
