/** A filter, named the way it is printed on the ring. */
export interface NdFilter {
  readonly name: string;
  readonly stops: number;
}

/**
 * Stop values are the honest ones: ND100 and ND400 are sold as round numbers but are not
 * powers of two, and rounding them loses most of a stop. Same list as nd_timer/exposure.py.
 */
export const COMMON_FILTERS: readonly NdFilter[] = [
  { name: 'ND2', stops: 1 },
  { name: 'ND4', stops: 2 },
  { name: 'ND8', stops: 3 },
  { name: 'ND16', stops: 4 },
  { name: 'ND32', stops: 5 },
  { name: 'ND64', stops: 6 },
  { name: 'ND100', stops: 6.64 },
  { name: 'ND400', stops: 8.64 },
  { name: 'ND1000', stops: 10 },
  { name: 'ND32000', stops: 15 },
  { name: 'ND100.000', stops: 16.6 },
  { name: 'ND1.000.000', stops: 20 },
];
