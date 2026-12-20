/** The ISOs a camera offers, in thirds of a stop. */
// prettier-ignore
export const STANDARD_ISOS: readonly number[] = [
  100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600,
];

/** The f-numbers as the camera prints them, in thirds, so that each can be dialled in. */
// prettier-ignore
export const APERTURES: readonly number[] = [
  1.4, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 3.5,
  4, 4.5, 5, 5.6, 6.3, 7.1, 8, 9, 10,
  11, 13, 14, 16, 18, 20, 22,
];
