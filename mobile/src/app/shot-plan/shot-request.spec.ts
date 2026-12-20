import { SCENARIOS } from '../scenarios/scenario';
import { DEFAULT_SETTINGS } from '../settings/settings';
import { FIRST_PLAN, onManual, withHandSetTime, withScenario } from './shot-plan';
import { shotRequest } from './shot-request';

describe('shotRequest', () => {
  it('asks for the time on screen after the delay, in whole milliseconds', () => {
    const plan = withHandSetTime(FIRST_PLAN, 1 / 15);

    expect(shotRequest(plan, DEFAULT_SETTINGS)).toEqual({ exposureMillis: 67, delayMillis: 8000 });
  });

  it('leaves the camera settings alone when filters are used, also on MANUAL', () => {
    const request = shotRequest(onManual(FIRST_PLAN, DEFAULT_SETTINGS), DEFAULT_SETTINGS);

    expect(request).not.toHaveProperty('iso');
    expect(request).not.toHaveProperty('aperture');
  });

  it('brings the ISO and aperture along in NO FILTERS', () => {
    const night = withScenario(FIRST_PLAN, SCENARIOS.at(-1)!);

    expect(shotRequest(night, DEFAULT_SETTINGS)).toMatchObject({ iso: 100, aperture: 11 });
  });
});
