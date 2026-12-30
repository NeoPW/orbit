import { invoke } from '@tauri-apps/api/core';
import { platform } from './platform.ts';

/**
 * Calls `handler` for every press of the Android Back button or gesture, which then does nothing on its own.
 * Does nothing elsewhere. Returns the unsubscribe function.
 */
export function onBackButton(handler: () => void): () => void {
  if (platform !== 'android') return () => {};
  let active = true;
  let unlisten: (() => Promise<void>) | undefined;
  void import('@tauri-apps/api/app')
    .then(({ onBackButtonPress }) => onBackButtonPress(() => handler()))
    .then((listener) => {
      if (active) unlisten = () => listener.unregister();
      else void listener.unregister();
    });
  return () => {
    active = false;
    void unlisten?.();
  };
}

/** Puts the Android app in the background without ending it (the `reminders` plugin's `minimize`). */
export async function sendToBackground(): Promise<void> {
  if (platform !== 'android') return;
  await invoke('plugin:reminders|minimize');
}
