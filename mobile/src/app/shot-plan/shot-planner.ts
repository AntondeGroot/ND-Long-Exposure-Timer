import { computed, Injectable, signal } from '@angular/core';
import type { Exposure } from '../exposure/exposure-maths';
import type { CameraSettings } from '../recipe/recipe';
import type { Scenario } from '../scenarios/scenario';
import { savedSettings, saveSettings } from '../settings/saved-settings';
import type { Settings } from '../settings/settings';
import {
  FIRST_PLAN,
  onAuto,
  onManual,
  recipeFor,
  withCameraSettings,
  withHandSetTime,
  withMetered,
  withScenario,
} from './shot-plan';

/**
 * The one plan and the settings that all screens share. It only holds them; what a change
 * means is decided in shot-plan.ts and settings.ts.
 */
@Injectable({ providedIn: 'root' })
export class ShotPlanner {
  private readonly currentPlan = signal(FIRST_PLAN);
  private readonly currentSettings = signal(savedSettings());

  readonly plan = this.currentPlan.asReadonly();
  readonly settings = this.currentSettings.asReadonly();
  readonly recipe = computed(() => recipeFor(this.plan(), this.settings()));

  sync(metered: Exposure): void {
    this.currentPlan.update((plan) => withMetered(plan, metered));
  }

  chooseScenario(scenario: Scenario): void {
    this.currentPlan.update((plan) => withScenario(plan, scenario));
  }

  setTime(seconds: number): void {
    this.currentPlan.update((plan) => withHandSetTime(plan, seconds));
  }

  switchToManual(): void {
    this.currentPlan.update((plan) => onManual(plan, this.settings()));
  }

  switchToAuto(): void {
    this.currentPlan.update(onAuto);
  }

  setOnCamera(changed: Partial<CameraSettings>): void {
    this.currentPlan.update((plan) => withCameraSettings(plan, changed));
  }

  changeSettings(change: (settings: Settings) => Settings): void {
    this.currentSettings.update(change);
    saveSettings(this.settings());
  }
}
