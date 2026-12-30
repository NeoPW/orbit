import { useSyncExternalStore } from 'react';
import { PHONE_QUERY } from '../ui/useIsPhone.ts';
import { parsePath, pathOf, type Route } from './routes.ts';

// The current route lives in the address bar. Navigation inside the app pushes
// a history entry, so back and forward and reload work on the desktop and in
// the browser alike. On the phone, switching tabs replaces the entry, so Back
// never retraces the visited tabs.

const NAVIGATE_EVENT = 'orbit:navigate';
const DEV = import.meta.env.DEV;

function subscribe(onChange: () => void): () => void {
  const onPop = () => {
    normalizeLocation();
    onChange();
  };
  window.addEventListener('popstate', onPop);
  window.addEventListener(NAVIGATE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onPop);
    window.removeEventListener(NAVIGATE_EVENT, onChange);
  };
}

/** Path and query: the query carries the review step. */
function currentLocation(): string {
  return window.location.pathname + window.location.search;
}

/** Replaces `/`, unknown paths and trailing slashes with the route's own path, without a new history entry. */
export function normalizeLocation(): void {
  const { redirect } = parsePath(currentLocation(), { dev: DEV });
  if (redirect !== undefined) window.history.replaceState(window.history.state, '', redirect);
}

interface EntryState {
  orbit?: number;
  from?: string;
}

/** The current entry: its position among the ones the app pushed (0 for the entry the app was opened on) and the path it was opened from. */
export function historyEntry(): { index: number; from?: string } {
  const state = window.history.state as EntryState | null;
  return { index: state?.orbit ?? 0, from: state?.from };
}

/** The destinations of the phone's bottom navigation. */
const TABS: Route['name'][] = ['home', 'today', 'workouts', 'settings'];

function onPhone(): boolean {
  return window.matchMedia?.(PHONE_QUERY).matches ?? false;
}

/** `replace` puts the route in place of the current one, which Back then skips. */
export function navigate(route: Route, { replace = false }: { replace?: boolean } = {}): void {
  const path = pathOf(route);
  if (path === currentLocation()) return;
  const { index, from } = historyEntry();
  if (replace || (onPhone() && TABS.includes(route.name))) window.history.replaceState({ orbit: index, from }, '', path);
  else window.history.pushState({ orbit: index + 1, from: currentLocation() }, '', path);
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
}

/** Goes back to the screen the current one was opened from, or to `fallback` when it was opened directly by its address. */
export function goBack(fallback: Route): void {
  if (historyEntry().index > 0) window.history.back();
  else navigate(fallback, { replace: onPhone() });
}

export function useRoute(): Route {
  const path = useSyncExternalStore(subscribe, currentLocation);
  return parsePath(path, { dev: DEV }).route;
}
