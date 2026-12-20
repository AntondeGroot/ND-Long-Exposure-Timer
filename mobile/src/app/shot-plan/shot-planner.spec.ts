import { TestBed } from '@angular/core/testing';
import { ShotPlanner } from './shot-planner';

describe('ShotPlanner', () => {
  afterEach(() => localStorage.clear());

  it('works the recipe out again when a setting changes, and leaves the time alone', () => {
    const planner = TestBed.inject(ShotPlanner);
    planner.sync({ iso: 100, aperture: 11, shutterSeconds: 1 / 60 });
    expect(planner.recipe()?.filters.filters).not.toEqual([]);

    planner.changeSettings((settings) => ({ ...settings, filterBag: [] }));

    expect(planner.recipe()?.filters.filters).toEqual([]);
    expect(planner.plan().seconds).toBe(1);
  });
});
