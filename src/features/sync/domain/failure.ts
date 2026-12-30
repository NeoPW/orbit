import type { SyncState } from '../data/state.ts';
import type { FailureReason } from '../data/types.ts';

/** Why the last sync failed, as shown to the user. */
export const FAILURE_REASONS: Record<FailureReason, string> = {
  offline: 'no connection',
  token: 'token refused',
  version: 'different schema version',
  server: 'server error',
};

/** How long a missing network stays quiet after the last successful sync. */
const OFFLINE_GRACE_MS = 24 * 60 * 60 * 1000;

/**
 * Whether the last failed sync needs the user's attention: at once for a refused token, a server error or a
 * different schema version; a missing network only once the last success is over a day old (or there is none).
 */
export function needsAttention(state: Pick<SyncState, 'lastSuccess' | 'lastFailure'>, now: Date): boolean {
  if (!state.lastFailure) return false;
  if (state.lastFailure.reason !== 'offline') return true;
  return !state.lastSuccess || now.getTime() - new Date(state.lastSuccess).getTime() > OFFLINE_GRACE_MS;
}
