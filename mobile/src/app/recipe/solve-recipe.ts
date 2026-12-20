/**
 * Working back from the time you want to the filters and camera settings that give it,
 * ported from nd_timer/recipe.py. Filters are the coarse control, ISO is the trim, and
 * the aperture moves last and least because it changes the photograph.
 */
import { shutterAfterShift, type Exposure } from '../exposure/exposure-maths';
import type { FilterChoice } from '../filters/filter-choice';
import { APERTURES, STANDARD_ISOS } from './camera-ladders';
import { isCheaper, priceOf } from './recipe-price';
import { recipeOf, type CameraSettings, type Recipe } from './recipe';

/** The noise the photographer accepts and the lens they own. Never crossed for a better fit. */
export interface CameraLimits {
  readonly highestIso: number;
  readonly lowestAperture: number;
  readonly highestAperture: number;
}

/**
 * The cheapest recipe among those that come closest to `wantedSeconds`. `choices` is what
 * filterChoices() gives: never empty, weakest first.
 */
export function solveRecipe(
  wantedSeconds: number,
  metered: Exposure,
  choices: readonly FilterChoice[],
  limits: CameraLimits,
): Recipe {
  return settingsWithin(limits, metered)
    .map((settings) => {
      const filters = nearestFilters(wantedSeconds, metered, settings, choices);
      return recipeOf(wantedSeconds, metered, settings, filters);
    })
    .reduce((best, candidate) => cheaperOf(best, candidate, metered.aperture));
}

/** Every ISO at every aperture inside the limits; the metered value where none fits. */
function settingsWithin(limits: CameraLimits, metered: Exposure): readonly CameraSettings[] {
  const isos = STANDARD_ISOS.filter((iso) => iso <= limits.highestIso);
  const apertures = APERTURES.filter(
    (aperture) => aperture >= limits.lowestAperture && aperture <= limits.highestAperture,
  );
  return orElse(apertures, metered.aperture).flatMap((aperture) =>
    orElse(isos, metered.iso).map((iso) => ({ iso, aperture })),
  );
}

function orElse(values: readonly number[], fallback: number): readonly number[] {
  return values.length > 0 ? values : [fallback];
}

/** The stack nearest to what these settings still need; the weaker of two equally near. */
function nearestFilters(
  wantedSeconds: number,
  metered: Exposure,
  settings: CameraSettings,
  choices: readonly FilterChoice[],
): FilterChoice {
  const neededStops = Math.log2(wantedSeconds / shutterAfterShift(metered, settings));
  const distance = (choice: FilterChoice) => Math.abs(choice.stops - neededStops);
  return choices.reduce((nearest, choice) =>
    distance(choice) < distance(nearest) ? choice : nearest,
  );
}

function cheaperOf(best: Recipe, candidate: Recipe, meteredAperture: number): Recipe {
  const candidateWins = isCheaper(
    priceOf(candidate, meteredAperture),
    priceOf(best, meteredAperture),
  );
  return candidateWins ? candidate : best;
}
