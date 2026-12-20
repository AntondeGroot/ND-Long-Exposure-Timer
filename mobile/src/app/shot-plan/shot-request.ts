import type { ShotRequest } from '../camera/nd-camera';
import type { Settings } from '../settings/settings';
import type { ShotPlan } from './shot-plan';

const MILLIS_PER_SECOND = 1000;

/**
 * What SHOOT asks of the camera. In NO FILTERS the ISO and aperture go along, because there
 * the app is the whole exposure. Otherwise the photographer dials them in.
 */
export function shotRequest(plan: ShotPlan, settings: Settings): ShotRequest {
  const times = {
    exposureMillis: Math.round(plan.seconds * MILLIS_PER_SECOND),
    delayMillis: settings.delaySeconds * MILLIS_PER_SECOND,
  };
  if (plan.scenario.usesFilters || !plan.byHand) return times;
  return { ...times, iso: plan.byHand.iso, aperture: plan.byHand.aperture };
}
