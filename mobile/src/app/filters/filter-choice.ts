import type { FilterBag } from './filter-bag';
import type { NdFilter } from './nd-filter';

/** Stacking more is possible, but vignetting and colour cast cost more than it gains. */
const MAX_STACKED_FILTERS = 3;

/** What can go on the lens: a filter, a stack, or nothing at all. */
export interface FilterChoice {
  readonly filters: readonly NdFilter[];
  readonly stops: number;
}

export function filterLabel(choice: FilterChoice): string {
  if (choice.filters.length === 0) return 'none';
  return choice.filters.map((filter) => filter.name).join(' + ');
}

/**
 * Every usable combination of the owned filters, weakest first. Stacks that land on the
 * same stops count once, as the one with the fewest filters.
 */
export function filterChoices(owned: FilterBag): readonly FilterChoice[] {
  const byStops = new Map<number, FilterChoice>();
  for (let size = 0; size <= MAX_STACKED_FILTERS; size++) {
    for (const filters of stacksOf(owned, size)) {
      const stops = totalStops(filters);
      if (!byStops.has(stops)) byStops.set(stops, { filters, stops });
    }
  }
  return [...byStops.values()].sort((a, b) => a.stops - b.stops);
}

/** Every way to pick `size` filters, keeping their order. */
function stacksOf(filters: FilterBag, size: number): readonly NdFilter[][] {
  if (size === 0) return [[]];
  return filters.flatMap((first, index) =>
    stacksOf(filters.slice(index + 1), size - 1).map((rest) => [first, ...rest]),
  );
}

/** To two decimals, so that float noise does not make equal stacks look different. */
function totalStops(filters: readonly NdFilter[]): number {
  const total = filters.reduce((sum, filter) => sum + filter.stops, 0);
  return Math.round(total * 100) / 100;
}
