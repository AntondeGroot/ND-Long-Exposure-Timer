import { exposureThroughFilter, shutterAfterShift } from './exposure-maths';

describe('exposure maths', () => {
  it('doubles the exposure for each stop of filtration', () => {
    const quarterSecond = 0.25;
    const tenStops = 10;

    // An ND1000 is ten stops, so 2^10 = 1024 times the time.
    expect(exposureThroughFilter(quarterSecond, tenStops)).toBeCloseTo(256);
  });

  it('buys back a stop of shutter with a stop of extra ISO', () => {
    const metered = { iso: 100, aperture: 11, shutterSeconds: 1 / 60 };

    const shutter = shutterAfterShift(metered, { iso: 200, aperture: 11 });

    // Exactly half. A camera's nearest speed is 1/125, but snapping to it is not
    // the arithmetic's job.
    expect(shutter).toBeCloseTo(1 / 120, 10);
  });

  it('counts a doubled f-number as two stops', () => {
    const metered = { iso: 100, aperture: 8, shutterSeconds: 1 };

    expect(shutterAfterShift(metered, { iso: 100, aperture: 16 })).toBeCloseTo(4, 10);
  });
});
