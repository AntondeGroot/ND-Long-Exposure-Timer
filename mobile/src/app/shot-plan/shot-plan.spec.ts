import { filterLabel } from '../filters/filter-choice';
import { COMMON_FILTERS } from '../filters/nd-filter';
import { SCENARIOS, type Scenario } from '../scenarios/scenario';
import { DEFAULT_SETTINGS } from '../settings/settings';
import {
  FIRST_PLAN,
  onAuto,
  onManual,
  recipeFor,
  withCameraSettings,
  withHandSetTime,
  withMetered,
  withScenario,
} from './shot-plan';

const DUSK = { iso: 100, aperture: 11, shutterSeconds: 1 / 60 };
const BAG = COMMON_FILTERS.filter(({ name }) => ['ND8', 'ND64', 'ND1000'].includes(name));
const SETTINGS = { ...DEFAULT_SETTINGS, filterBag: BAG };
const SYNCED = withMetered(FIRST_PLAN, DUSK);
const NIGHT = withScenario(SYNCED, scenario('NO FILTERS'));

describe('the time', () => {
  it('comes from the scenario, halfway through its range', () => {
    const river = withScenario(SYNCED, scenario('RIVER'));

    expect(river.seconds).toBe(4);
    expect(river.isTimeHandSet).toBe(false);
  });

  it('is marked as hand-set until a scenario is chosen again', () => {
    const dialled = withHandSetTime(SYNCED, 208);

    expect(dialled).toMatchObject({ seconds: 208, isTimeHandSet: true });
    expect(withScenario(dialled, scenario('RIVER')).isTimeHandSet).toBe(false);
  });
});

describe('AUTO', () => {
  it('has no recipe until the camera has been read', () => {
    expect(recipeFor(FIRST_PLAN, SETTINGS)).toBeNull();
  });

  it('works the filters back from the time', () => {
    // A second is six stops from 1/60.
    expect(filterLabel(recipeFor(SYNCED, SETTINGS)!.filters)).toBe('ND64');
  });

  it('stays inside the lens it was told about', () => {
    const recipe = recipeFor(SYNCED, { ...SETTINGS, lowestAperture: 4, highestAperture: 8 })!;

    expect(recipe.aperture).toBeLessThanOrEqual(8);
  });
});

describe('MANUAL', () => {
  const manual = onManual(SYNCED, SETTINGS);

  it('starts from the recipe that AUTO was showing', () => {
    expect(recipeFor(manual, SETTINGS)).toEqual(recipeFor(SYNCED, SETTINGS));
  });

  it('keeps the filters and shows the miss when the ISO moves', () => {
    const brighter = recipeFor(withCameraSettings(manual, { iso: 200 }), SETTINGS)!;

    expect(filterLabel(brighter.filters)).toBe('ND64');
    expect(brighter.errorStops).toBeCloseTo(recipeFor(manual, SETTINGS)!.errorStops + 1);
  });

  it('may go past the limits that hold AUTO', () => {
    const zoom = { ...SETTINGS, lowestAperture: 4, highestAperture: 8 };
    const chosen = withCameraSettings(onManual(SYNCED, zoom), { iso: 1600, aperture: 16 });

    expect(recipeFor(chosen, zoom)).toMatchObject({ iso: 1600, aperture: 16 });
  });

  it('is undone by AUTO', () => {
    expect(onAuto(withCameraSettings(manual, { iso: 1600 }))).toEqual(SYNCED);
  });

  it('starts at ISO 100 and f/11 without a reading', () => {
    expect(onManual(FIRST_PLAN, SETTINGS).byHand).toMatchObject({ iso: 100, aperture: 11 });
  });
});

describe('NO FILTERS', () => {
  it('is on MANUAL and cannot be put on AUTO', () => {
    expect(NIGHT.byHand).not.toBeNull();
    expect(onAuto(NIGHT)).toBe(NIGHT);
  });

  it('has no recipe, because there is nothing to measure against', () => {
    expect(recipeFor(NIGHT, SETTINGS)).toBeNull();
  });

  it('keeps the time that was set', () => {
    const night = withScenario(withHandSetTime(SYNCED, 208), scenario('NO FILTERS'));

    expect(night).toMatchObject({ seconds: 208, isTimeHandSet: true });
  });

  it('starts from the camera settings read at SYNC, on the nearest step', () => {
    const metered = withMetered(FIRST_PLAN, { iso: 810, aperture: 4, shutterSeconds: 1 / 30 });

    const night = withScenario(metered, scenario('NO FILTERS'));

    expect(night.byHand).toMatchObject({ iso: 800, aperture: 4 });
  });

  it('goes back to AUTO when left', () => {
    expect(withScenario(NIGHT, scenario('RIVER')).byHand).toBeNull();
  });
});

function scenario(name: string): Scenario {
  return SCENARIOS.find((candidate) => candidate.name === name)!;
}
