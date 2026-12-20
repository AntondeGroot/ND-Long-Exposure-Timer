/** The exposures that suit a scene. Both ends belong to the range. */
export interface TimeRange {
  readonly shortestSeconds: number;
  readonly longestSeconds: number;
}

/** A kind of scene. NO FILTERS is a plain timer, so it has no time it wants. */
export interface Scenario {
  readonly name: string;
  readonly range: TimeRange | null;
  readonly usesFilters: boolean;
}

/** Same scenarios and times as nd_timer/subjects.py. */
export const SCENARIOS: readonly Scenario[] = [
  // Past about half a second the crests merge into fog.
  filtered('WAVES', 1 / 15, 0.5),
  // Long enough that the water turns to mist over the sand.
  filtered('BEACH WAVE', 2, 5),
  // Silky, with strands still visible.
  filtered('WATERFALL', 0.25, 2),
  // Flattened texture, reflections kept.
  filtered('RIVER', 2, 8),
  // Long enough that people smear, short enough that they do not vanish.
  filtered('GHOST CROWD', 10, 30),
  filtered('CLOUDS', 120, 360),
  filtered('GLASSY', 60, 300),
  // Long enough that anyone walking through leaves no trace.
  filtered('NO PEOPLE', 120, 480),
  { name: 'NO FILTERS', range: null, usesFilters: false },
];

function filtered(name: string, shortestSeconds: number, longestSeconds: number): Scenario {
  return { name, range: { shortestSeconds, longestSeconds }, usesFilters: true };
}
