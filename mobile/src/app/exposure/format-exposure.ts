const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;

/** Fast speeds read as fractions, as on the dial; the camera goes decimal at 0.4. */
const FRACTIONS_BELOW_SECONDS = 0.4;

/** Past this a tenth of a second changes nothing about the shot. */
const TENTHS_SHOWN_BELOW_SECONDS = 10;

/**
 * The exposure written the way it is read off the screen. Precision follows length: a
 * fast shutter is a fraction, a minute wants its seconds, an hour does not.
 */
export function formatExposure(seconds: number): string {
  if (seconds < FRACTIONS_BELOW_SECONDS) return `1/${Math.round(1 / seconds)} s`;
  if (seconds < TENTHS_SHOWN_BELOW_SECONDS) return `${seconds.toFixed(1)} s`;

  const whole = Math.round(seconds);
  if (whole < SECONDS_PER_MINUTE) return `${whole} s`;
  if (whole < SECONDS_PER_HOUR) return writtenInMinutes(whole);
  return writtenInHours(whole);
}

function writtenInMinutes(wholeSeconds: number): string {
  const minutes = Math.floor(wholeSeconds / SECONDS_PER_MINUTE);
  const seconds = wholeSeconds % SECONDS_PER_MINUTE;
  return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
}

function writtenInHours(wholeSeconds: number): string {
  const hours = Math.floor(wholeSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((wholeSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}
