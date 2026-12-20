import { clock, secondsUntil } from './clock';

describe('clock', () => {
  it.each([
    [0, '0:00'],
    [65, '1:05'],
    [3600, '60:00'],
  ])('writes %d seconds as %s', (seconds, written) => {
    expect(clock(seconds)).toBe(written);
  });
});

describe('secondsUntil', () => {
  it('never says less time is left than there is', () => {
    expect(secondsUntil(10_000, 8_999)).toBe(2);
    expect(secondsUntil(10_000, 9_999)).toBe(1);
    expect(secondsUntil(10_000, 10_500)).toBe(0);
  });
});
