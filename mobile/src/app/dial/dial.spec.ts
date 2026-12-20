import {
  isSecondAnAdjustment,
  longer,
  LONGEST_SECONDS,
  oneSecondLonger,
  oneSecondShorter,
  shorter,
  SHORTEST_SECONDS,
} from './dial';

describe('dial', () => {
  it('walks the camera ladder while the time is in seconds', () => {
    expect(longer(1 / 8)).toBe(1 / 6);
    expect(shorter(1 / 8)).toBe(1 / 10);
    expect(longer(15)).toBe(16);
  });

  it('joins the ladder from a time between two rungs', () => {
    expect(longer(7)).toBe(8);
    expect(shorter(7)).toBe(6);
  });

  it('rounds up to the next whole minute past the ladder', () => {
    expect(longer(16)).toBe(60);
    expect(longer(137)).toBe(180);
  });

  it('leaves the minutes through 16 seconds', () => {
    expect(shorter(137)).toBe(120);
    expect(shorter(60)).toBe(16);
    expect(shorter(40)).toBe(16);
    expect(shorter(16)).toBe(15);
  });

  it('moves one second and comes back exactly', () => {
    expect(oneSecondLonger(139)).toBe(140);
    expect(oneSecondShorter(oneSecondLonger(139))).toBe(139);
  });

  it('stops at 1/125 s and at an hour', () => {
    expect(shorter(SHORTEST_SECONDS)).toBe(SHORTEST_SECONDS);
    expect(oneSecondShorter(0.5)).toBe(SHORTEST_SECONDS);
    expect(longer(LONGEST_SECONDS)).toBe(LONGEST_SECONDS);
    expect(oneSecondLonger(LONGEST_SECONDS)).toBe(LONGEST_SECONDS);
  });

  it('offers a second only where it is an adjustment', () => {
    // A second added to 1/8 is three stops.
    expect(isSecondAnAdjustment(1 / 8)).toBe(false);
    expect(isSecondAnAdjustment(1)).toBe(true);
  });
});
