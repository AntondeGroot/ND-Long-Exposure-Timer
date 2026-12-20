import { toggleFilter } from './filter-bag';
import { COMMON_FILTERS } from './nd-filter';

const [ND2, , ND8, , , ND64] = COMMON_FILTERS;

describe('toggleFilter', () => {
  const bag = [ND8, ND64];

  it('takes out a filter that was in the bag', () => {
    expect(toggleFilter(bag, ND64)).toEqual([ND8]);
  });

  it('puts a filter where it belongs rather than on the end', () => {
    expect(toggleFilter(bag, ND2)).toEqual([ND2, ND8, ND64]);
  });

  it('gives the same bag back after toggling twice', () => {
    expect(toggleFilter(toggleFilter(bag, ND64), ND64)).toEqual(bag);
  });
});
