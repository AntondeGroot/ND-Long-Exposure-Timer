import { STANDARD_ISOS } from './camera-ladders';
import type { Recipe } from './recipe';

/** The finest step the camera's ISO ladder offers. */
const FINEST_STEP_STOPS = 1 / 3;

/** Half a step either side is as near as anything can be set, so it costs nothing. */
const CLOSEST_SETTABLE_STOPS = FINEST_STEP_STOPS / 2;

/**
 * What a recipe spends, per stop (per filter for glass). A miss weighs most because it ends
 * up in the file whatever is done afterwards. Aperture weighs more than ISO because it
 * changes what the photograph is, not only how clean it is. The reasoning behind each
 * number is in nd_timer/recipe.py; keep the two the same.
 */
const MISS_WEIGHT = 5;
const APERTURE_WEIGHT = 2;
const ISO_WEIGHT = 1;
const FILTER_WEIGHT = 2;

/** How good a recipe is. Landing on the time comes first; price decides between equals. */
export interface RecipePrice {
  readonly wholeStepsMissed: number;
  readonly cost: number;
}

export function priceOf(recipe: Recipe, meteredAperture: number): RecipePrice {
  return {
    wholeStepsMissed: Math.floor(Math.abs(recipe.errorStops) / FINEST_STEP_STOPS),
    cost: costOf(recipe, meteredAperture),
  };
}

export function isCheaper(one: RecipePrice, other: RecipePrice): boolean {
  if (one.wholeStepsMissed !== other.wholeStepsMissed) {
    return one.wholeStepsMissed < other.wholeStepsMissed;
  }
  return one.cost < other.cost;
}

function costOf(recipe: Recipe, meteredAperture: number): number {
  const missed = Math.max(0, Math.abs(recipe.errorStops) - CLOSEST_SETTABLE_STOPS);
  const apertureMoved = Math.abs(2 * Math.log2(recipe.aperture / meteredAperture));
  // Above the bottom of the ladder, not above the metered ISO: the noise is in the number.
  const isoAboveBase = Math.max(0, Math.log2(recipe.iso / STANDARD_ISOS[0]));
  return (
    MISS_WEIGHT * missed +
    APERTURE_WEIGHT * apertureMoved +
    ISO_WEIGHT * isoAboveBase +
    FILTER_WEIGHT * recipe.filters.filters.length
  );
}
