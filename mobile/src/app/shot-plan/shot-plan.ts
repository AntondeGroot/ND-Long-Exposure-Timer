/**
 * The shot being planned and every change to it, ported from nd_timer/device.py. You choose
 * the time; on AUTO the rest is worked back from it, on MANUAL the ISO and aperture are yours.
 */
import type { Exposure } from '../exposure/exposure-maths';
import { filterChoices, type FilterChoice } from '../filters/filter-choice';
import { recipeOf, type CameraSettings, type Recipe } from '../recipe/recipe';
import { solveRecipe } from '../recipe/solve-recipe';
import { SCENARIOS, type Scenario } from '../scenarios/scenario';
import { sweetSpot } from '../scenarios/time-range';
import type { Settings } from '../settings/settings';
import { onTheLadders, UNMETERED_SETTINGS } from './starting-settings';

const NO_GLASS: FilterChoice = { filters: [], stops: 0 };

/** The settings taken over on MANUAL, and the glass that was on the lens at the time. */
export interface ByHand extends CameraSettings {
  readonly filters: FilterChoice;
}

export interface ShotPlan {
  readonly scenario: Scenario;
  readonly seconds: number;
  /** The time is the photographer's own rather than the scenario's. */
  readonly isTimeHandSet: boolean;
  /** What the camera read at SYNC; null until then. */
  readonly metered: Exposure | null;
  /** Null on AUTO. */
  readonly byHand: ByHand | null;
}

export const FIRST_PLAN: ShotPlan = {
  scenario: SCENARIOS[0],
  seconds: 1,
  isTimeHandSet: false,
  metered: null,
  byHand: null,
};

/** The filters and settings for the time, or null while there is no scene to work from. */
export function recipeFor(plan: ShotPlan, settings: Settings): Recipe | null {
  if (!plan.metered || !plan.scenario.usesFilters) return null;
  if (plan.byHand) return recipeOf(plan.seconds, plan.metered, plan.byHand, plan.byHand.filters);
  return solveRecipe(plan.seconds, plan.metered, filterChoices(settings.filterBag), settings);
}

export function withMetered(plan: ShotPlan, metered: Exposure): ShotPlan {
  return { ...plan, metered };
}

export function withHandSetTime(plan: ShotPlan, seconds: number): ShotPlan {
  return { ...plan, seconds, isTimeHandSet: true };
}

/** A scenario brings its own time. NO FILTERS has none, so the time stays as it was. */
export function withScenario(plan: ShotPlan, scenario: Scenario): ShotPlan {
  const moved = { ...plan, scenario, byHand: byHandIn(scenario, plan) };
  if (!scenario.range) return moved;
  return { ...moved, seconds: sweetSpot(scenario.range), isTimeHandSet: false };
}

/**
 * MANUAL, starting from what AUTO had chosen, so that nothing jumps. NO FILTERS is always
 * on MANUAL already.
 */
export function onManual(plan: ShotPlan, settings: Settings): ShotPlan {
  if (plan.byHand) return plan;
  const { iso, aperture, filters } = recipeFor(plan, settings) ?? {
    ...UNMETERED_SETTINGS,
    filters: NO_GLASS,
  };
  return { ...plan, byHand: { iso, aperture, filters } };
}

/** AUTO, except in NO FILTERS, where there is nothing for it to choose. */
export function onAuto(plan: ShotPlan): ShotPlan {
  return plan.scenario.usesFilters ? { ...plan, byHand: null } : plan;
}

/** Only on MANUAL. Not held to the limits in the settings: those tell AUTO where to look. */
export function withCameraSettings(plan: ShotPlan, changed: Partial<CameraSettings>): ShotPlan {
  return plan.byHand ? { ...plan, byHand: { ...plan.byHand, ...changed } } : plan;
}

/** NO FILTERS forces MANUAL, and leaving it goes back to AUTO. Otherwise nothing changes. */
function byHandIn(scenario: Scenario, plan: ShotPlan): ByHand | null {
  if (scenario.usesFilters === plan.scenario.usesFilters) return plan.byHand;
  if (scenario.usesFilters) return null;
  const nearestToHand = plan.byHand ?? plan.metered ?? UNMETERED_SETTINGS;
  return { ...onTheLadders(nearestToHand), filters: NO_GLASS };
}
