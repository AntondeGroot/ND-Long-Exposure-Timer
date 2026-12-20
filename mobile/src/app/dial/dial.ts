/**
 * The steps the exposure time moves in, ported from nd_timer/dial.py. It covers 1/125 s
 * to an hour: the camera's own third-stop ladder while the time is in seconds, whole
 * minutes after that, and single seconds for the times in between.
 */

const SECONDS_PER_MINUTE = 60;

// prettier-ignore
const LADDER_SECONDS: readonly number[] = [
  1 / 125, 1 / 100, 1 / 80, 1 / 60, 1 / 50, 1 / 40, 1 / 30, 1 / 25,
  1 / 20, 1 / 15, 1 / 13, 1 / 10, 1 / 8, 1 / 6, 1 / 5, 1 / 4, 1 / 3,
  0.4, 0.5, 0.6, 0.8,
  1, 1.3, 1.6, 2, 2.5, 3.2,
  4, 5, 6, 8, 10, 13, 15,
];

export const SHORTEST_SECONDS = LADDER_SECONDS[0];
const LONGEST_RUNG_SECONDS = LADDER_SECONDS.at(-1)!;

/** Where the steps become whole minutes and the time is written as a clock. */
export const FIRST_MINUTE_REGION_SECONDS = 16;

export const LONGEST_SECONDS = 60 * SECONDS_PER_MINUTE;

/** Below this a second is a jump of stops, not an adjustment. */
const FINE_ADJUSTMENT_FROM_SECONDS = 1;

/** The next time up: a rung while in seconds, the next whole minute after. */
export function longer(seconds: number): number {
  if (seconds < LONGEST_RUNG_SECONDS) return rungAbove(seconds);
  if (seconds < FIRST_MINUTE_REGION_SECONDS) return FIRST_MINUTE_REGION_SECONDS;
  return withinLimits(nextWholeMinute(seconds));
}

/** The next time down. The minutes are left through 16 s, never by rounding to zero. */
export function shorter(seconds: number): number {
  if (seconds <= FIRST_MINUTE_REGION_SECONDS) return rungBelow(seconds);
  return Math.max(previousWholeMinute(seconds), FIRST_MINUTE_REGION_SECONDS);
}

export function oneSecondLonger(seconds: number): number {
  return withinLimits(seconds + 1);
}

export function oneSecondShorter(seconds: number): number {
  return withinLimits(seconds - 1);
}

/** Whether the screen should offer a second on or off at this time. */
export function isSecondAnAdjustment(seconds: number): boolean {
  return seconds >= FINE_ADJUSTMENT_FROM_SECONDS;
}

function rungAbove(seconds: number): number {
  return LADDER_SECONDS.find((rung) => rung > seconds) ?? LONGEST_RUNG_SECONDS;
}

function rungBelow(seconds: number): number {
  return LADDER_SECONDS.filter((rung) => rung < seconds).at(-1) ?? SHORTEST_SECONDS;
}

function nextWholeMinute(seconds: number): number {
  return (Math.floor(seconds / SECONDS_PER_MINUTE) + 1) * SECONDS_PER_MINUTE;
}

function previousWholeMinute(seconds: number): number {
  return (Math.ceil(seconds / SECONDS_PER_MINUTE) - 1) * SECONDS_PER_MINUTE;
}

function withinLimits(seconds: number): number {
  return Math.min(Math.max(seconds, SHORTEST_SECONDS), LONGEST_SECONDS);
}
