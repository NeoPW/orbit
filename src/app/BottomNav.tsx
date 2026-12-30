import { CalendarClock, Dumbbell, House, Settings, type LucideIcon } from 'lucide-react';
import type { MouseEvent } from 'react';
import { useNow } from '../core/dates/today.ts';
import { navigate } from '../core/routing/useRoute.ts';
import { pathOf, type Route, type Section } from '../core/routing/routes.ts';
import { needsAttention } from '../features/sync/domain/failure.ts';
import { useSync } from '../features/sync/ui/SyncRunner.tsx';
import styles from './BottomNav.module.css';

interface Entry {
  route: Route;
  section: Section;
  label: string;
  icon: LucideIcon;
}

/** The phone's destinations; Plan and Review are desktop screens. */
const ENTRIES: Entry[] = [
  { route: { name: 'home' }, section: 'home', label: 'Home', icon: House },
  { route: { name: 'today' }, section: 'today', label: 'Today', icon: CalendarClock },
  { route: { name: 'workouts' }, section: 'workouts', label: 'Workouts', icon: Dumbbell },
  { route: { name: 'settings' }, section: 'settings', label: 'Settings', icon: Settings },
];

/** Navigation at the bottom of the phone layout, above the system's gesture bar. */
export function BottomNav({ current }: { current: Section | null }) {
  const sync = useSync();
  const now = useNow(60000);
  const alert = sync.connected && needsAttention(sync.state, now);

  function onClick(event: MouseEvent<HTMLAnchorElement>, route: Route) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(route);
  }

  // A project opened on the phone belongs to Plan, which is not here: it was reached from Home.
  const marked = current === 'plan' ? 'home' : current;

  return (
    <nav className={styles.nav} aria-label="Main">
      {ENTRIES.map((entry) => {
        const Icon = entry.icon;
        return (
          <a
            key={entry.section}
            href={pathOf(entry.route)}
            className={styles.link}
            aria-current={entry.section === marked ? 'page' : undefined}
            onClick={(event) => onClick(event, entry.route)}
          >
            <span className={styles.badged}>
              <Icon className={styles.icon} aria-hidden="true" />
              {alert && entry.section === 'settings' && <span className={styles.dot} aria-hidden="true" />}
            </span>
            <span>{entry.label}</span>
            {alert && entry.section === 'settings' && <span className="visually-hidden">, sync failed</span>}
          </a>
        );
      })}
    </nav>
  );
}
