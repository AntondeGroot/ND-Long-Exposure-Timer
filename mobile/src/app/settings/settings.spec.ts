import { DEFAULT_SETTINGS, withHighestAperture, withLowestAperture } from './settings';

describe('settings', () => {
  const zoom = { ...DEFAULT_SETTINGS, lowestAperture: 4, highestAperture: 8 };

  it('moves either end of the lens', () => {
    expect(withLowestAperture(zoom, 5.6).lowestAperture).toBe(5.6);
    expect(withHighestAperture(zoom, 16).highestAperture).toBe(16);
  });

  it('never lets the two ends of the lens cross', () => {
    expect(withLowestAperture(zoom, 11).lowestAperture).toBe(8);
    expect(withHighestAperture(zoom, 2.8).highestAperture).toBe(4);
  });
});
