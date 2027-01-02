import { PanelLeftClose, PanelLeftOpen, Pause, Play } from 'lucide-react';
import { useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { withShortcut } from '../../app/shortcuts/keys.ts';
import { MAIN, SETTINGS, type Entry } from '../../app/Sidebar.tsx';
import { useNow, useToday } from '../../core/dates/today.ts';
import { useLiveQuery } from '../../core/db/live.ts';
import type { Section } from '../../core/routing/routes.ts';
import { useRoute } from '../../core/routing/useRoute.ts';
import { useSettings } from '../../features/settings/data/settings.ts';
import { getTimerView, type TimerView } from '../../features/timer/data/timer-view.ts';
import { formatElapsed, workedMs } from '../../features/timer/domain/timer.ts';
import styles from './AtlasNav.module.css';
import { AtlasTree } from './AtlasTree.tsx';
import { loadAtlas } from './data.ts';
import { linkTo } from './link.ts';
import { clampWidth, DEFAULT_WIDTH, MAX_WIDTH, MIN_WIDTH, readPrefs, writePrefs, type AtlasPrefs } from './prefs.ts';
import { buildAtlas, placeOf } from './tree.ts';
import { useTip } from './useTip.tsx';

const NARROW = '(max-width: 959px)';

function useNarrow(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(NARROW);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia(NARROW).matches,
  );
}

/** An icon; the destination the open page belongs to also shows its name. */
function Destination({ entry, current, page }: { entry: Entry; current: boolean; page: boolean }) {
  const Icon = entry.icon;
  return (
    <a
      {...linkTo(entry.route)}
      className={styles.destination}
      aria-label={entry.label}
      aria-current={current ? (page ? 'page' : 'true') : undefined}
      data-tip={withShortcut(entry.label, entry.shortcut)}
    >
      <Icon aria-hidden="true" />
      <span className={styles.name}>{entry.label}</span>
    </a>
  );
}

/** The running or paused session; leads to focus mode. */
function Session({ view, rail }: { view: TimerView; rail: boolean }) {
  const now = useNow(1000);
  const paused = view.timer.pausedAt !== null;
  const Icon = paused ? Pause : Play;
  const label = `${view.title}, ${paused ? 'paused' : 'running'}`;
  return (
    <a
      {...linkTo({ name: 'focus' })}
      className={styles.session}
      style={{ '--pc': view.projectColor ?? 'var(--color-primary)' } as CSSProperties}
      aria-label={`${label}: open focus mode`}
      data-tip={rail ? label : undefined}
      title={rail ? undefined : label}
    >
      <Icon aria-hidden="true" />
      <span className={styles.title}>{view.title}</span>
      <span className={styles.time}>{formatElapsed(workedMs(view.timer, now))}</span>
    </a>
  );
}

/** The sidebar as a map: destinations as one row of icons, and below them every goal and project that is going on. */
export function AtlasNav({ current }: { current: Section | null }) {
  const route = useRoute();
  const today = useToday();
  const { settings } = useSettings();
  const narrow = useNarrow();
  const [prefs, setPrefs] = useState(readPrefs);
  const nav = useRef<HTMLElement>(null);
  const taskId = route.name === 'task' ? route.id : null;
  const data = useLiveQuery((db) => loadAtlas(db, taskId), [taskId]);
  const session = useLiveQuery(getTimerView, []);
  const rail = narrow || prefs.rail;
  const { handlers, tip } = useTip(rail);

  function change(patch: Partial<AtlasPrefs>, save = true) {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    if (save) writePrefs(next);
  }

  function toggle(key: string) {
    change({ toggled: prefs.toggled.includes(key) ? prefs.toggled.filter((k) => k !== key) : [...prefs.toggled, key] });
  }

  function onDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !nav.current) return;
    change({ width: clampWidth(event.clientX - nav.current.getBoundingClientRect().left) }, false);
  }

  function onResizeKey(event: KeyboardEvent) {
    const width = { ArrowLeft: prefs.width - 16, ArrowRight: prefs.width + 16, Home: MIN_WIDTH, End: MAX_WIDTH }[event.key];
    if (width === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    change({ width: clampWidth(width) });
  }

  const atlas = data && buildAtlas(data, new Set(prefs.toggled), today, settings.leadDays);
  const empty = atlas && atlas.goals.length + atlas.loose.length === 0 && !atlas.backlog;
  const Toggle = rail ? PanelLeftOpen : PanelLeftClose;
  const toggleLabel = rail ? 'Expand sidebar' : 'Collapse sidebar';

  return (
    <nav
      ref={nav}
      data-ui="sidebar"
      data-rail={rail}
      className={styles.nav}
      style={rail ? undefined : { width: prefs.width }}
      aria-label="Main"
      {...handlers}
    >
      <div className={styles.destinations}>
        {MAIN.map((entry) => (
          <Destination key={entry.section} entry={entry} current={entry.section === current} page={entry.route.name === route.name} />
        ))}
      </div>

      <div className={styles.map}>
        {atlas && !empty && (
          <AtlasTree atlas={atlas} place={placeOf(route, data.task)} exact={route.name !== 'task'} rail={rail} onToggle={toggle} />
        )}
        {empty && !rail && <p className={styles.empty}>Goals and projects you add in Plan appear here.</p>}
      </div>

      <div className={styles.foot}>
        {session && <Session view={session} rail={rail} />}
        <div className={styles.footRow}>
          <Destination entry={SETTINGS} current={current === 'settings'} page />
          {!narrow && (
            <button type="button" className={styles.destination} aria-label={toggleLabel} data-tip={toggleLabel} onClick={() => change({ rail: !prefs.rail })}>
              <Toggle aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {!rail && (
        <div
          role="separator"
          tabIndex={0}
          className={styles.separator}
          aria-orientation="vertical"
          aria-label="Sidebar width"
          aria-valuenow={prefs.width}
          aria-valuemin={MIN_WIDTH}
          aria-valuemax={MAX_WIDTH}
          onKeyDown={onResizeKey}
          onPointerDown={(event) => event.button === 0 && event.currentTarget.setPointerCapture(event.pointerId)}
          onPointerMove={onDrag}
          onLostPointerCapture={() => writePrefs(prefs)}
          onDoubleClick={() => change({ width: DEFAULT_WIDTH })}
        />
      )}
      {tip}
    </nav>
  );
}
