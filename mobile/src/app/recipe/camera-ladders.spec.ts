import { STANDARD_ISOS, stepped } from './camera-ladders';

describe('stepped', () => {
  it('moves one step and stays put at the ends', () => {
    expect(stepped(STANDARD_ISOS, 100, 1)).toBe(125);
    expect(stepped(STANDARD_ISOS, 100, -1)).toBe(100);
    expect(stepped(STANDARD_ISOS, 1600, 1)).toBe(1600);
  });
});
