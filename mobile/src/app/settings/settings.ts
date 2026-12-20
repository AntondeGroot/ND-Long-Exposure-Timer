import { FULL_FILTER_BAG, type FilterBag } from '../filters/filter-bag';
import { APERTURES } from '../recipe/camera-ladders';
import type { CameraLimits } from '../recipe/solve-recipe';

/** The waits between SHOOT and the shutter opening, which let the tripod go still. */
export const DELAYS_SECONDS: readonly number[] = [0, 2, 5, 8, 10, 15, 20, 30];

/** The photographer's gear and habits: what stays the same from one evening to the next. */
export interface Settings extends CameraLimits {
  readonly filterBag: FilterBag;
  readonly delaySeconds: number;
  readonly nightMode: boolean;
}

/** Every filter and every lens, so that the app is useful before it is configured. */
export const DEFAULT_SETTINGS: Settings = {
  filterBag: FULL_FILTER_BAG,
  highestIso: 400,
  lowestAperture: APERTURES[0],
  highestAperture: APERTURES.at(-1)!,
  delaySeconds: 8,
  nightMode: false,
};

/** How far the lens opens. Stops at its other end, so there is always an aperture left. */
export function withLowestAperture(settings: Settings, aperture: number): Settings {
  return { ...settings, lowestAperture: Math.min(aperture, settings.highestAperture) };
}

/** How far the lens stops down. Stops at its other end too. */
export function withHighestAperture(settings: Settings, aperture: number): Settings {
  return { ...settings, highestAperture: Math.max(aperture, settings.lowestAperture) };
}
