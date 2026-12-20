import { TestBed } from '@angular/core/testing';
import { DEFAULT_SETTINGS } from '../settings/settings';
import { saveSettings } from '../settings/saved-settings';
import { ShotPlanner } from '../shot-plan/shot-planner';
import { followNightMode } from './night-mode';

describe('night mode', () => {
  const root = document.documentElement;

  afterEach(() => {
    localStorage.clear();
    root.classList.remove('night');
  });

  it('follows the setting, both ways', () => {
    follow();
    expect(isNight()).toBe(false);

    setNightMode(true);
    expect(isNight()).toBe(true);

    setNightMode(false);
    expect(isNight()).toBe(false);
  });

  it('is still on after a restart', () => {
    saveSettings({ ...DEFAULT_SETTINGS, nightMode: true });

    follow();

    expect(isNight()).toBe(true);
  });

  function follow(): void {
    TestBed.runInInjectionContext(followNightMode);
    TestBed.tick();
  }

  function setNightMode(nightMode: boolean): void {
    TestBed.inject(ShotPlanner).changeSettings((settings) => ({ ...settings, nightMode }));
    TestBed.tick();
  }

  function isNight(): boolean {
    return root.classList.contains('night');
  }
});
