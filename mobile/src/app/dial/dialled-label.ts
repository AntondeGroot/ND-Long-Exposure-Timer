import { formatExposure } from '../exposure/format-exposure';
import { FIRST_MINUTE_REGION_SECONDS } from './dial';

const SECONDS_PER_MINUTE = 60;

/**
 * The time as it reads while it is being set. Past the ladder it is a clock, so a second
 * on or off moves a digit instead of reflowing the whole number.
 */
export function dialledLabel(seconds: number): string {
  if (seconds < FIRST_MINUTE_REGION_SECONDS) return formatExposure(seconds);

  const whole = Math.round(seconds);
  return `${twoDigits(Math.floor(whole / SECONDS_PER_MINUTE))}:${twoDigits(whole % SECONDS_PER_MINUTE)}`;
}

function twoDigits(amount: number): string {
  return String(amount).padStart(2, '0');
}
