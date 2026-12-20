import type { SyncStatus } from './camera-sync';

const MILLIS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;

/** The status line. It gives the age of a reading, because the light changes over minutes. */
export function syncNote(status: SyncStatus, nowEpochMillis: number): string {
  switch (status.kind) {
    case 'never':
      return 'Not synced';
    case 'reading':
      return 'Reading the camera';
    case 'failed':
      return 'Camera did not answer';
    case 'synced':
      return `Synced ${age(nowEpochMillis - status.atEpochMillis)}`;
  }
}

function age(millis: number): string {
  const minutes = Math.floor(millis / MILLIS_PER_MINUTE);
  if (minutes < 1) return 'now';
  if (minutes < MINUTES_PER_HOUR) return `${minutes} min ago`;
  return `${Math.floor(minutes / MINUTES_PER_HOUR)} h ago`;
}
