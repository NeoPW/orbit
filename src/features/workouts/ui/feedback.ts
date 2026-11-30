// Sound and vibration for the workout timers. Both stay silent where the platform has no support or blocks them.

import { vibrate as platformVibrate } from '../../../platform/notify.ts';

let context: AudioContext | null = null;

/** One audio context for the app, created on first use (the first check or Start is a user gesture). */
function audio(): AudioContext | null {
  try {
    const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return null;
    context ??= new Context();
    void context.resume().catch(() => {});
    return context;
  } catch {
    return null;
  }
}

/** Plays sine tones one after the other: [frequency in Hz, start offset in s, length in s]. */
function tones(list: [number, number, number][], volume = 0.25): void {
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + 0.02;
  for (const [frequency, offset, length] of list) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const t = start + offset;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.05);
  }
}

function vibrate(pattern: number | number[]): void {
  void platformVibrate(pattern).catch(() => {});
}

/** A short tap when a set is checked off. */
export function setLoggedFeedback(): void {
  vibrate(10);
  audio(); // Unlocks sound for the timers that follow.
}

/** The end of a rest countdown: two rising tones and a double buzz. */
export function restEndFeedback(): void {
  tones([
    [784, 0, 0.35],
    [1047, 0.18, 0.5],
  ]);
  vibrate([200, 100, 200]);
}

/** A phase change of a timed run: one tone, high for a hold, low for a switch, and a short buzz. */
export function phaseFeedback(to: 'hold' | 'switch'): void {
  tones([[to === 'hold' ? 1047 : 659, 0, 0.3]]);
  vibrate(150);
}

/** The end of a timed run: a three-tone chime and a long buzz. */
export function runEndFeedback(): void {
  tones([
    [659, 0, 0.4],
    [784, 0.2, 0.4],
    [1047, 0.4, 0.8],
  ]);
  vibrate([300, 120, 300]);
}
