import { CalendarCheck, CircleCheck, Focus, FolderKanban, NotebookPen, Plus, Search, Target } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { MAIN, SETTINGS, type Entry } from '../../app/Sidebar.tsx';
import { useOpenAppSheet } from '../../app/shortcuts/AppSheets.tsx';
import { keyInput } from '../../app/shortcuts/ShortcutProvider.tsx';
import { matchShortcut, withShortcut } from '../../app/shortcuts/keys.ts';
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

/** The palette belongs to the shortcuts, which open it on Ctrl+K only; so the button presses that. */
function openPalette() {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true }));
}

function Destination({ entry, selected }: { entry: Entry; selected: boolean }) {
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
      <span className={styles.label}>
        <span>{entry.label}</span>
      </span>
    </a>
  );
}

/**
 * The navigation as a dock floating over the bottom of the window: the destinations, search, "new", and at its end the
 * focus session, or the button that starts one.
 */
export function Dock({ current }: { current: Section | null }) {
  const openSheet = useOpenAppSheet();
  const view = useLiveQuery(getTimerView, []);
  return (
    <div className={styles.place}>
      <nav data-ui="dock" className={styles.dock} aria-label="Main">
        <ul className={styles.destinations}>
          {[...MAIN, SETTINGS].map((entry) => (
            <li key={entry.section}>
              <Destination entry={entry} selected={entry.section === current} />
            </li>
          ))}
        </ul>
        <span className={styles.divider} aria-hidden="true" />
        <button type="button" className={styles.round} aria-label="Search" data-tip={withShortcut('Search', 'palette')} onClick={openPalette}>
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
        {view === null && <StartFocus onHome={current === 'home'} />}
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
      {view.timer.pausedAt !== null && <StartFocus onHome={onHome} compact />}
      <SessionSegment view={view} actions={actions} onHome={onHome} />
      {actions.dialogs}
    </>
  );
}

/** Opens the launcher above the dock. `F` does too, except on Home, where it goes to the focus field of the screen. */
function StartFocus({ onHome, compact = false }: { onHome: boolean; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const slot = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const dismiss = useCallback(() => setOpen(false), []);
  useOutsidePress(open, [slot], dismiss);

  useEffect(() => {
    if (onHome) return;
    const onKey = (event: KeyboardEvent) => {
      if (matchShortcut(keyInput(event), 'global')?.action !== 'focus-field') return;
      event.preventDefault();
      setOpen(true);
    };
    // Before the shortcuts of the app, which would go to Home.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onHome]);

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
        className={compact ? styles.round : styles.start}
        aria-label={compact ? 'Focus on something else' : undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-tip={withShortcut(compact ? 'Focus on something else' : 'Start focus', 'focus-field')}
        onClick={() => setOpen(!open)}
      >
        <Focus aria-hidden="true" />
        {!compact && 'Focus'}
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
