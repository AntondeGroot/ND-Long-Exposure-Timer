import { formatExposure } from './format-exposure';

describe('formatExposure', () => {
  it.each([
    [1 / 125, '1/125 s'],
    [1.1, '1.1 s'],
    [47, '47 s'],
    [120, '2m'],
    [137, '2m 17s'],
    [3600, '1h'],
    [4200, '1h 10m'],
  ])('writes %d seconds to the precision that matters: %s', (seconds, written) => {
    expect(formatExposure(seconds)).toBe(written);
  });
});
