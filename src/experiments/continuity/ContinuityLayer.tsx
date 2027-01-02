import { useEffect } from 'react';
import { startTicks } from './tick.ts';
import { startContinuity } from './transition.ts';

/** Draws nothing: follows the navigation and the ticks while the experiment is on. */
export function ContinuityLayer() {
  useEffect(startContinuity, []);
  useEffect(startTicks, []);
  return null;
}
