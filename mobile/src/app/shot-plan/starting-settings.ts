import { APERTURES, STANDARD_ISOS } from '../recipe/camera-ladders';
import type { CameraSettings } from '../recipe/recipe';

/** Where MANUAL starts with nothing to go on: base ISO and a landscape aperture. */
export const UNMETERED_SETTINGS: CameraSettings = { iso: STANDARD_ISOS[0], aperture: 11 };

/** The nearest settings that the app can step from. A camera may report one in between. */
export function onTheLadders({ iso, aperture }: CameraSettings): CameraSettings {
  return { iso: nearest(STANDARD_ISOS, iso), aperture: nearest(APERTURES, aperture) };
}

function nearest(ladder: readonly number[], wanted: number): number {
  return ladder.reduce((best, rung) =>
    Math.abs(rung - wanted) < Math.abs(best - wanted) ? rung : best,
  );
}
