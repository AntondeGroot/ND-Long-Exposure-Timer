import { filterChoices, filterLabel } from '../filters/filter-choice';
import type { NdFilter } from '../filters/nd-filter';
import { errorLabel, type Recipe } from './recipe';
import { solveRecipe } from './solve-recipe';

const ND8: NdFilter = { name: 'ND8', stops: 3 };
const ND64: NdFilter = { name: 'ND64', stops: 6 };
const ND1000: NdFilter = { name: 'ND1000', stops: 10 };
const CHOICES = filterChoices([ND8, ND64, ND1000]);
const ONLY_ND8 = filterChoices([ND8]);
const LIMITS = { highestIso: 400, lowestAperture: 1.4, highestAperture: 22 };

// The light this app is for.
const DUSK = { iso: 100, aperture: 11, shutterSeconds: 1 / 60 };

/** Half of the camera's finest step: nothing on it could bring the time closer. */
const CLOSEST_SETTABLE_STOPS = 1 / 6;

describe('solveRecipe', () => {
  it('names the stack that exposes for the time asked for', () => {
    // 2m 19s is 13 stops past 1/60. Nothing else has to move, so nothing else does.
    const recipe = solveRecipe(139, DUSK, CHOICES, LIMITS);

    expect(filterLabel(recipe.filters)).toBe('ND8 + ND1000');
    expect(recipe).toMatchObject({ iso: 100, aperture: 11 });
    expect(errorLabel(recipe)).toBe('exact');
  });

  it('closes with ISO the gap the filters leave', () => {
    // 5.4 stops past 1/60, between ND8 and ND64. ISO 125 would land a third short.
    const recipe = solveRecipe(0.707, DUSK, CHOICES, LIMITS);

    expect(filterLabel(recipe.filters)).toBe('ND64');
    expect(recipe).toMatchObject({ iso: 160, aperture: 11 });
    expectAsCloseAsSettable(recipe);
  });

  it('stops down a little rather than spend two stops of ISO', () => {
    const recipe = solveRecipe(208, DUSK, CHOICES, LIMITS);

    expect(recipe.iso).toBe(100);
    expect(recipe.aperture).toBeGreaterThan(11);
    expect(recipe.aperture).toBeLessThan(16);
    expectAsCloseAsSettable(recipe);
  });

  it('uses one filter where a stack would land on the same time', () => {
    const recipe = solveRecipe(1.07, DUSK, CHOICES, LIMITS);

    expect(recipe.filters.filters).toHaveLength(1);
    expect(errorLabel(recipe)).toBe('exact');
  });

  it('comes down to base ISO from a scene metered at 800', () => {
    const handheld = { iso: 800, aperture: 4, shutterSeconds: 1 / 60 };

    expect(solveRecipe(208, handheld, CHOICES, LIMITS).iso).toBe(100);
  });

  it('gives two close times one recipe, but does not call both exact', () => {
    const afternoon = { iso: 100, aperture: 11, shutterSeconds: 1 / 250 };

    const nine = solveRecipe(9 * 60, afternoon, CHOICES, LIMITS);
    const ten = solveRecipe(10 * 60, afternoon, CHOICES, LIMITS);

    expect(ten).toMatchObject({ filters: nine.filters, iso: nine.iso, aperture: nine.aperture });
    expect(errorLabel(nine)).toBe('exact');
    expect(errorLabel(ten)).not.toBe('exact');
    expectAsCloseAsSettable(ten);
  });

  it('says how far off it is when the filter bag cannot reach', () => {
    const recipe = solveRecipe(208, DUSK, ONLY_ND8, LIMITS);

    expect(errorLabel(recipe)).toBe('+8.6st');
    expect(recipe.errorStops).toBe(Math.log2(208 / recipe.achievedSeconds));
  });

  it('never crosses the ISO ceiling, however well it would fit', () => {
    expect(solveRecipe(4, DUSK, CHOICES, LIMITS).iso).toBe(400);
    expect(solveRecipe(4, DUSK, CHOICES, { ...LIMITS, highestIso: 200 }).iso).toBe(200);
  });

  it('never goes past the ends of the lens', () => {
    // Without the limit, this same scene stops down past f/11.
    const recipe = solveRecipe(208, DUSK, CHOICES, { ...LIMITS, highestAperture: 11 });

    expect(recipe.aperture).toBeLessThanOrEqual(11);
  });
});

function expectAsCloseAsSettable(recipe: Recipe): void {
  expect(Math.abs(recipe.errorStops)).toBeLessThanOrEqual(CLOSEST_SETTABLE_STOPS);
}
