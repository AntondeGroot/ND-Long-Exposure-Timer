import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { savedSettings } from '../settings/saved-settings';
import { SettingsScreen } from './settings-screen';

describe('SettingsScreen', () => {
  let fixture: ComponentFixture<SettingsScreen>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(SettingsScreen);
    await fixture.whenStable();
  });

  afterEach(() => localStorage.clear());

  // Each button is wired to its own setting, and the change is kept without a Save.
  it.each([
    ['Shorter delay', { delaySeconds: 5 }],
    ['Higher ISO limit', { highestIso: 500 }],
    ['Widest aperture: higher f-number', { lowestAperture: 1.6 }],
    ['Narrowest aperture: lower f-number', { highestAperture: 20 }],
  ])('keeps the change made with "%s"', (name, changed) => {
    fixture.nativeElement.querySelector(`[aria-label="${name}"]`).click();

    expect(savedSettings()).toMatchObject(changed);
  });

  it('turns night mode on', () => {
    fixture.nativeElement.querySelector('input').click();

    expect(savedSettings().nightMode).toBe(true);
  });

  it('takes a filter out of the bag', () => {
    const [, nd2]: HTMLInputElement[] = fixture.nativeElement.querySelectorAll('input');
    expect(nd2.checked).toBe(true);

    nd2.click();

    expect(savedSettings().filterBag.map((filter) => filter.name)).not.toContain('ND2');
  });

  it('calls no delay off', async () => {
    const shorter = fixture.nativeElement.querySelector('[aria-label="Shorter delay"]');
    for (let press = 0; press < 3; press++) shorter.click();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('app-stepper').textContent).toContain('Off');
  });
});
