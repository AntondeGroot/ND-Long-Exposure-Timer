import { COMMON_FILTERS, type NdFilter } from './nd-filter';

/** The filters the photographer owns. Recipes only ever ask for these. */
export type FilterBag = readonly NdFilter[];

/** Starts full: an app that offers nothing until it is set up looks broken. */
export const FULL_FILTER_BAG: FilterBag = COMMON_FILTERS;

/**
 * In if it was out, out if it was in. Keeps the common filters' order, so the stacks do
 * not depend on the order the filters were ticked in.
 */
export function toggleFilter(bag: FilterBag, toggled: NdFilter): FilterBag {
  return COMMON_FILTERS.filter((filter) => bag.includes(filter) !== (filter === toggled));
}
