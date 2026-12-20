import {
  exposureThroughFilter,
  shutterAfterShift,
  type Exposure,
} from '../exposure/exposure-maths';
import type { FilterChoice } from '../filters/filter-choice';

/** Too small a miss to be worth reading. Not the same as "could not be set closer". */
const EXACT_WITHIN_STOPS = 0.05;

/** What the photographer dials in on the camera. */
export interface CameraSettings {
  readonly iso: number;
  readonly aperture: number;
}

/** What to put on the lens and set on the camera for the time asked for. */
export interface Recipe extends CameraSettings {
  readonly filters: FilterChoice;
  /** The exposure that these settings and filters actually come to. */
  readonly achievedSeconds: number;
  /** What shooting the wanted time costs: positive is brighter than metered. */
  readonly errorStops: number;
}

/** What a set of settings comes to, without choosing any of them. MANUAL uses only this. */
export function recipeOf(
  wantedSeconds: number,
  metered: Exposure,
  settings: CameraSettings,
  filters: FilterChoice,
): Recipe {
  const unfiltered = shutterAfterShift(metered, settings);
  const achievedSeconds = exposureThroughFilter(unfiltered, filters.stops);
  return {
    iso: settings.iso,
    aperture: settings.aperture,
    filters,
    achievedSeconds,
    errorStops: Math.log2(wantedSeconds / achievedSeconds),
  };
}

/** The miss as the DEV row prints it: "exact", "+0.3st", "-3.0st". */
export function errorLabel({ errorStops }: Recipe): string {
  if (Math.abs(errorStops) <= EXACT_WITHIN_STOPS) return 'exact';
  const sign = errorStops > 0 ? '+' : '-';
  return `${sign}${Math.abs(errorStops).toFixed(1)}st`;
}
