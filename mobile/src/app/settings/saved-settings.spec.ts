import { COMMON_FILTERS } from '../filters/nd-filter';
import { savedSettings, saveSettings } from './saved-settings';
import { DEFAULT_SETTINGS } from './settings';

describe('saved settings', () => {
  afterEach(() => localStorage.clear());

  it('come back as they were saved', () => {
    const mine = {
      filterBag: [COMMON_FILTERS[2], COMMON_FILTERS[5]],
      highestIso: 800,
      lowestAperture: 4,
      highestAperture: 16,
      delaySeconds: 0,
      nightMode: true,
    };

    saveSettings(mine);

    expect(savedSettings()).toEqual(mine);
  });

  it('are the defaults on the first start', () => {
    expect(savedSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it.each(['{"highestIso":', 'null', '[]', '"text"'])(
    'are the defaults when what was saved is damaged: %s',
    (damaged) => {
      localStorage.setItem('settings', damaged);

      expect(savedSettings()).toEqual(DEFAULT_SETTINGS);
    },
  );

  it('only lose the value that is no longer known', () => {
    localStorage.setItem('settings', '{"highestIso":123,"delaySeconds":5,"filters":["ND8","ND9"]}');

    expect(savedSettings()).toEqual({
      ...DEFAULT_SETTINGS,
      delaySeconds: 5,
      filterBag: [COMMON_FILTERS[2]],
    });
  });

  it('take the whole default lens when its ends are crossed', () => {
    localStorage.setItem('settings', '{"lowestAperture":16,"highestAperture":4}');

    expect(savedSettings()).toMatchObject({ lowestAperture: 1.4, highestAperture: 22 });
  });
});
