import { dialledLabel } from './dialled-label';

describe('dialledLabel', () => {
  it.each([
    [1 / 8, '1/8 s'],
    [15, '15 s'],
    [16, '00:16'],
    [141, '02:21'],
    [3600, '60:00'],
  ])('writes %d seconds as %s', (seconds, written) => {
    expect(dialledLabel(seconds)).toBe(written);
  });
});
