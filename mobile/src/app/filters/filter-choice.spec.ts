import { filterChoices, filterLabel } from './filter-choice';
import { COMMON_FILTERS } from './nd-filter';

const [ND2, ND4, ND8, , , ND64] = COMMON_FILTERS;

describe('filterChoices', () => {
  it('offers nothing, each filter and every stack, weakest first', () => {
    const labels = filterChoices([ND2, ND8, ND64]).map(filterLabel);

    expect(labels).toEqual([
      'none',
      'ND2',
      'ND8',
      'ND2 + ND8',
      'ND64',
      'ND2 + ND64',
      'ND8 + ND64',
      'ND2 + ND8 + ND64',
    ]);
  });

  it('prefers one filter over a stack of the same strength', () => {
    const threeStops = filterChoices([ND2, ND4, ND8]).find((choice) => choice.stops === 3);

    expect(threeStops?.filters).toEqual([ND8]);
  });

  it('never stacks more than three', () => {
    const stackSizes = filterChoices(COMMON_FILTERS).map((choice) => choice.filters.length);

    expect(Math.max(...stackSizes)).toBe(3);
  });
});
