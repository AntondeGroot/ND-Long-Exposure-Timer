import { SCENARIOS } from './scenario';
import { directionInto, rangeLabel, sweetSpot } from './time-range';

describe('time range', () => {
  const river = { shortestSeconds: 2, longestSeconds: 8 };

  it('suits both of its ends, and points back in from just past them', () => {
    expect(directionInto(river, 2)).toBeNull();
    expect(directionInto(river, 8)).toBeNull();
    expect(directionInto(river, 1.9)).toBe('longer');
    expect(directionInto(river, 8.1)).toBe('shorter');
  });

  it('has its sweet spot halfway in stops', () => {
    expect(sweetSpot(river)).toBe(4);
  });

  it.each([
    [1 / 15, 0.5, '1/15-1/2s'],
    [1, 1.5, '1-1.5s'],
    [120, 360, '2-6min'],
  ])('is written in the unit both ends share: %d to %d is %s', (shortest, longest, written) => {
    expect(rangeLabel({ shortestSeconds: shortest, longestSeconds: longest })).toBe(written);
  });
});

describe('SCENARIOS', () => {
  it('only goes without a range where there are no filters', () => {
    const withoutRange = SCENARIOS.filter((scenario) => scenario.range === null);

    expect(withoutRange.map((scenario) => scenario.name)).toEqual(['NO FILTERS']);
    expect(withoutRange[0].usesFilters).toBe(false);
  });
});
