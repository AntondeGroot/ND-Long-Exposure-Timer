/**
 * Exposure arithmetic for shooting through neutral-density filters, ported from
 * nd_timer/exposure.py. Two rules do all the work.
 *
 * Reciprocity: a stop gained on ISO or aperture is a stop given back on shutter.
 * Filtration: every stop of ND doubles the time, so ten stops is a factor of 1024.
 */

/** An ISO, an aperture and the shutter that goes with them. */
export interface Exposure {
  readonly iso: number;
  readonly aperture: number;
  readonly shutterSeconds: number;
}

/** How many stops brighter `adjusted` is than `base`, for ISO-like quantities. */
export function stopsBetween(base: number, adjusted: number): number {
  return Math.log2(adjusted / base);
}

/**
 * The shutter once ISO or aperture has been moved off the metered values, holding the
 * exposure the meter chose. Aperture counts double: f-numbers are a square-root scale.
 */
export function shutterAfterShift(
  metered: Exposure,
  working: Pick<Exposure, 'iso' | 'aperture'>,
): number {
  const isoStops = stopsBetween(metered.iso, working.iso);
  const apertureStops = 2 * stopsBetween(working.aperture, metered.aperture);
  return metered.shutterSeconds / 2 ** (isoStops + apertureStops);
}

/** The exposure needed once the filter is on: each stop doubles the time. */
export function exposureThroughFilter(baseSeconds: number, stops: number): number {
  if (baseSeconds <= 0) {
    throw new RangeError(`base exposure must be positive, got ${baseSeconds}`);
  }
  return baseSeconds * 2 ** stops;
}
