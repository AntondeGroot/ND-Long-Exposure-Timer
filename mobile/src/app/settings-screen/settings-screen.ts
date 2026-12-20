import { Component, computed, inject } from '@angular/core';
import { toggleFilter } from '../filters/filter-bag';
import { COMMON_FILTERS, type NdFilter } from '../filters/nd-filter';
import { Stepper } from '../press/stepper';
import { APERTURES, STANDARD_ISOS, stepped } from '../recipe/camera-ladders';
import { DELAYS_SECONDS, withHighestAperture, withLowestAperture } from '../settings/settings';
import { ShotPlanner } from '../shot-plan/shot-planner';
import { SubScreen } from '../sub-screen/sub-screen';

/** The photographer's gear and habits. Every change is kept at once; there is no Save. */
@Component({
  selector: 'app-settings-screen',
  imports: [Stepper, SubScreen],
  templateUrl: './settings-screen.html',
  styleUrl: './settings-screen.css',
})
export class SettingsScreen {
  private readonly planner = inject(ShotPlanner);

  protected readonly settings = this.planner.settings;
  protected readonly filters = COMMON_FILTERS;
  protected readonly delay = computed(() => {
    const seconds = this.settings().delaySeconds;
    return seconds ? `${seconds} s` : 'Off';
  });

  protected stepHighestIso(direction: 1 | -1): void {
    this.planner.changeSettings((settings) => ({
      ...settings,
      highestIso: stepped(STANDARD_ISOS, settings.highestIso, direction),
    }));
  }

  protected stepLowestAperture(direction: 1 | -1): void {
    this.planner.changeSettings((settings) =>
      withLowestAperture(settings, stepped(APERTURES, settings.lowestAperture, direction)),
    );
  }

  protected stepHighestAperture(direction: 1 | -1): void {
    this.planner.changeSettings((settings) =>
      withHighestAperture(settings, stepped(APERTURES, settings.highestAperture, direction)),
    );
  }

  protected stepDelay(direction: 1 | -1): void {
    this.planner.changeSettings((settings) => ({
      ...settings,
      delaySeconds: stepped(DELAYS_SECONDS, settings.delaySeconds, direction),
    }));
  }

  protected toggleNightMode(): void {
    this.planner.changeSettings((settings) => ({
      ...settings,
      nightMode: !settings.nightMode,
    }));
  }

  protected toggle(filter: NdFilter): void {
    this.planner.changeSettings((settings) => ({
      ...settings,
      filterBag: toggleFilter(settings.filterBag, filter),
    }));
  }
}
