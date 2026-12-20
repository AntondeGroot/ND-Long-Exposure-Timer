import type { TimeRange } from './scenario';

const SECONDS_PER_MINUTE = 60;

/** The middle of the range in stops, not in seconds: 1 s to 8 s gives 2.8 s. */
export function sweetSpot(range: TimeRange): number {
  return Math.sqrt(range.shortestSeconds * range.longestSeconds);
}

/** Which way to move the time to get back into the range, or null if it suits. */
export function directionInto(range: TimeRange, seconds: number): 'longer' | 'shorter' | null {
  if (seconds < range.shortestSeconds) return 'longer';
  if (seconds > range.longestSeconds) return 'shorter';
  return null;
}

/** "1/4-2s" or "2-6min": in the unit both ends share, so there is nothing to divide. */
export function rangeLabel({ shortestSeconds, longestSeconds }: TimeRange): string {
  if (shortestSeconds >= SECONDS_PER_MINUTE) {
    const shortest = written(shortestSeconds / SECONDS_PER_MINUTE);
    return `${shortest}-${written(longestSeconds / SECONDS_PER_MINUTE)}min`;
  }
  return `${written(shortestSeconds)}-${written(longestSeconds)}s`;
}

function written(amount: number): string {
  return amount < 1 ? `1/${Math.round(1 / amount)}` : String(amount);
}
