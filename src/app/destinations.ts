import { CalendarRange, ChartNoAxesCombined, House, NotebookPen, Settings, type LucideIcon } from 'lucide-react';
import type { Route, Section } from '../core/routing/routes.ts';
import type { GlobalAction } from './shortcuts/keys.ts';

export interface Destination {
  route: Route;
  section: Section;
  label: string;
  icon: LucideIcon;
  shortcut: GlobalAction;
}

/** The destinations of the desktop layout, in the order of the dock. */
export const DESTINATIONS: Destination[] = [
  { route: { name: 'home' }, section: 'home', label: 'Home', icon: House, shortcut: 'go-home' },
  { route: { name: 'plan' }, section: 'plan', label: 'Plan', icon: CalendarRange, shortcut: 'go-plan' },
  { route: { name: 'review' }, section: 'review', label: 'Review', icon: NotebookPen, shortcut: 'go-review' },
  { route: { name: 'stats' }, section: 'stats', label: 'Stats', icon: ChartNoAxesCombined, shortcut: 'go-stats' },
  { route: { name: 'settings' }, section: 'settings', label: 'Settings', icon: Settings, shortcut: 'go-settings' },
];
