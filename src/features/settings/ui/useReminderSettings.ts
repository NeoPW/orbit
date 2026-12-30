import { platform } from '../../../platform/platform.ts';
import { useNotificationPermission } from '../../notifications/ui/notification-permission.ts';
import { useSettings } from '../data/settings.ts';

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((label, i) => ({
  value: String(i + 1),
  label,
}));

/** The settings behind the Reminders section, and what this platform offers of it. */
export function useReminderSettings() {
  const { settings, loaded, save } = useSettings();
  const allowed = useNotificationPermission();
  return {
    settings,
    loaded,
    save,
    // The desktop and the phone remind on their own; the browser shows none.
    reminds: platform === 'desktop' || platform === 'android',
    /** Reminders are on, but Android does not let Orbit show them. */
    blocked: platform === 'android' && settings.remindersOn && allowed === false,
    // The review is not on the phone.
    review: platform !== 'android',
  };
}

export const BLOCKED_NOTE = 'Notifications are blocked for Orbit. Allow them in the Android settings to get reminders.';
export const BROWSER_NOTE = 'Reminders are shown by the desktop app.';
