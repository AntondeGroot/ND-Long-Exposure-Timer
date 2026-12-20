const MILLIS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;

/** "3:40". Minutes run on past the hour, the way the dial writes them. */
export function clock(wholeSeconds: number): string {
  const seconds = String(wholeSeconds % SECONDS_PER_MINUTE).padStart(2, '0');
  return `${Math.floor(wholeSeconds / SECONDS_PER_MINUTE)}:${seconds}`;
}

/** Rounded up, so it never says less time is left than there is. */
export function secondsUntil(epochMillis: number, nowEpochMillis: number): number {
  return Math.ceil(Math.max(0, epochMillis - nowEpochMillis) / MILLIS_PER_SECOND);
}
