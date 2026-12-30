import { addPluginListener, invoke } from '@tauri-apps/api/core';
import { platform } from './platform.ts';

export interface DesktopNotification {
  title: string;
  body: string;
  /** App path opened when the notification is clicked, for example `/focus`. */
  route: string;
}

const CLICK_EVENT = 'notification-clicked';

/** Shows a system notification on the desktop; does nothing in the browser. */
export async function showNotification({ title, body, route }: DesktopNotification): Promise<void> {
  if (platform !== 'desktop') return;
  await invoke('show_notification', { title, body, route });
}

/** Calls `handler` with the route of a clicked notification. Returns the unsubscribe function. */
export function onNotificationClick(handler: (route: string) => void): () => void {
  if (platform === 'android') return onAndroidTap(handler);
  if (platform !== 'desktop') return () => {};
  let active = true;
  let unlisten: (() => void) | undefined;
  void import('@tauri-apps/api/event')
    .then(({ listen }) => listen<string>(CLICK_EVENT, (event) => handler(event.payload)))
    .then((stop) => {
      if (active) unlisten = stop;
      else stop();
    });
  return () => {
    active = false;
    unlisten?.();
  };
}

// --- Android: the app's own `reminders` plugin (src-tauri/src/reminders.rs and the Kotlin RemindersPlugin) ---

/** What the phone asks the sync server when a reminder is due (see sync-server, "Reminder check"). */
export type ReminderCheck = { kind: 'habit'; id: string; date: string } | { kind: 'task'; id: string } | { kind: 'project'; id: string };

export interface AndroidReminder {
  id: number;
  /** Epoch milliseconds. */
  at: number;
  title: string;
  body: string;
  route: string;
  /** Null shows it without asking (the end of a focus session). */
  check: ReminderCheck | null;
  /** The notification channel; the reminders channel without one. */
  channel?: 'workout';
}

export interface ReminderServer {
  url: string;
  token: string;
  schemaVersion: number;
}

async function reminders<T>(command: string, payload?: unknown): Promise<T> {
  return invoke<T>(`plugin:reminders|${command}`, payload === undefined ? {} : { payload });
}

/** Replaces all reminders scheduled on the phone. Does nothing elsewhere. */
export async function scheduleAndroidReminders(list: AndroidReminder[], server: ReminderServer | null): Promise<void> {
  if (platform !== 'android') return;
  await reminders('schedule', { reminders: list, server });
}

/** Shows or updates the ongoing focus notification on the phone. */
export async function showOngoingNotification(title: string, body: string): Promise<void> {
  if (platform !== 'android') return;
  await reminders('show_ongoing', { title, body });
}

export async function clearOngoingNotification(): Promise<void> {
  if (platform !== 'android') return;
  await reminders('clear_ongoing');
}

let wakeLock: { release: () => Promise<void> } | null = null;
let wantScreenOn = false;

/** Asks the browser for a screen wake lock (where the Screen Wake Lock API exists); it is lost when the page hides. */
async function requestWakeLock(): Promise<void> {
  const api = (navigator as unknown as { wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock;
  if (!api || document.visibilityState !== 'visible') return;
  try {
    wakeLock = await api.request('screen');
  } catch {
    wakeLock = null;
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (wantScreenOn && platform !== 'android' && document.visibilityState === 'visible') void requestWakeLock();
  });
}

/** Keeps the screen on (a workout session is open) or lets it turn off again: the window flag on Android, a wake lock in the browser, nothing on the desktop. */
export async function keepScreenOn(on: boolean): Promise<void> {
  wantScreenOn = on;
  if (platform === 'android') {
    await reminders('keep_screen_on', { on });
    return;
  }
  if (platform === 'desktop') return;
  if (on) await requestWakeLock();
  else {
    await wakeLock?.release().catch(() => {});
    wakeLock = null;
  }
}

/** Vibrates with a pattern of on, off, on, … milliseconds: natively on Android (the WebView's own vibration is unreliable), through the browser elsewhere. Silent where there is no vibration. */
export async function vibrate(pattern: number | number[]): Promise<void> {
  if (platform === 'android') {
    await reminders('vibrate', { pattern: typeof pattern === 'number' ? [pattern] : pattern });
    return;
  }
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // No vibration here.
  }
}

/** A single short buzz that answers a touch; Android only, nothing on the desktop or in the browser. */
export async function vibrateTouch(ms: number): Promise<void> {
  if (platform !== 'android') return;
  await vibrate(ms);
}

/** Whether the phone may show notifications (always true elsewhere). */
export async function notificationsAllowed(): Promise<boolean> {
  if (platform !== 'android') return true;
  return (await reminders<{ granted: boolean }>('permission_state')).granted;
}

/** Asks Android for the notification permission when it is missing; resolves to whether it is granted. */
export async function requestNotificationPermission(): Promise<boolean> {
  if (platform !== 'android') return true;
  return (await reminders<{ granted: boolean }>('request_permission')).granted;
}

export interface WorkoutNotification {
  /** The session's name. */
  title: string;
  /** Epoch milliseconds. */
  startedAt: number;
  /** App path opened by a tap. */
  route: string;
  /** The running rest countdown: its end, what comes next, its alert's id and the countdown itself, handed back with an action. */
  rest: { endsAt: number; next: string; reminderId: number; timer: string } | null;
}

/** A tap on +15 s or Skip of the workout notification, with the countdown it showed. */
export interface WorkoutAction {
  action: 'more' | 'skip';
  timer: string;
}

/** Shows or updates the ongoing workout notification on the phone. Does nothing elsewhere. */
export async function showWorkoutNotification(notification: WorkoutNotification): Promise<void> {
  if (platform !== 'android') return;
  await reminders('show_workout', notification);
}

export async function clearWorkoutNotification(): Promise<void> {
  if (platform !== 'android') return;
  await reminders('clear_workout');
}

/** The workout notification's taps since the last call, in order; none elsewhere. */
export async function takeWorkoutActions(): Promise<WorkoutAction[]> {
  if (platform !== 'android') return [];
  return (await reminders<{ actions: WorkoutAction[] }>('take_workout_actions')).actions;
}

/** Calls `handler` when a workout notification action waits to be taken. Returns the unsubscribe function. */
export function onWorkoutAction(handler: () => void): () => void {
  if (platform !== 'android') return () => {};
  let active = true;
  let stop: (() => void) | undefined;
  void addPluginListener('reminders', 'workoutAction', handler)
    .then((listener) => {
      const unregister = () => void listener.unregister().catch(() => {});
      if (active) stop = unregister;
      else unregister();
    })
    .catch(() => {});
  return () => {
    active = false;
    stop?.();
  };
}

/** The listener that gets a tapped route: the latest one (React mounts effects twice in development). */
let tapListener: ((route: string) => void) | null = null;
/** A tapped route that arrived while no listener was there. */
let missedTap: string | null = null;

function deliverTap(route: string): void {
  if (tapListener) tapListener(route);
  else missedTap = route;
}

/** Taps on the phone: the route of the notification that opened or resumed the app, read at start and on resume. */
function onAndroidTap(handler: (route: string) => void): () => void {
  tapListener = handler;
  const take = () => {
    void reminders<{ route?: string | null }>('take_launch_route')
      .then(({ route }) => {
        if (route) deliverTap(route);
      })
      .catch(() => {});
  };
  if (missedTap) {
    const route = missedTap;
    missedTap = null;
    queueMicrotask(() => deliverTap(route));
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible') take();
  };
  take();
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    if (tapListener === handler) tapListener = null;
    document.removeEventListener('visibilitychange', onVisible);
  };
}
