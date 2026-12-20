import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  isSecondAnAdjustment,
  longer,
  oneSecondLonger,
  oneSecondShorter,
  shorter,
} from '../dial/dial';
import { dialledLabel } from '../dial/dialled-label';
import { formatExposure } from '../exposure/format-exposure';
import { RepeatOnHold } from '../press/repeat-on-hold';
import { directionInto, rangeLabel } from '../scenarios/time-range';
import { ShotPlanner } from '../shot-plan/shot-planner';

/** Glass this strong is drawn as dark as the panel gets: an ND8 and an ND1000 together. */
const DARKEST_AT_STOPS = 13;

/** The exposure time, behind glass: the panel darkens with the filters on the lens. */
@Component({
  selector: 'app-time-panel',
  imports: [RepeatOnHold, RouterLink],
  templateUrl: './time-panel.html',
  styleUrl: './time-panel.css',
  host: { '[style.--density]': 'density()', '[class.setting]': 'isSetting()' },
})
export class TimePanel {
  readonly note = input.required<string>();

  private readonly planner = inject(ShotPlanner);
  private readonly seconds = computed(() => this.planner.plan().seconds);
  private readonly range = computed(() => this.planner.plan().scenario.range);

  /** The time only moves after a tap on it, so a stray touch cannot change the shot. */
  protected readonly isSetting = signal(false);
  protected readonly isTimeHandSet = computed(() => this.planner.plan().isTimeHandSet);
  protected readonly time = computed(() =>
    this.isSetting() ? dialledLabel(this.seconds()) : formatExposure(this.seconds()),
  );
  protected readonly aim = computed(() => {
    const range = this.range();
    return range && `Aim for ${rangeLabel(range)}`;
  });
  protected readonly direction = computed(() => {
    const range = this.range();
    return range && directionInto(range, this.seconds());
  });
  protected readonly canAddSecond = computed(() => isSecondAnAdjustment(this.seconds()));
  protected readonly canDropSecond = computed(() => isSecondAnAdjustment(this.seconds() - 1));
  protected readonly density = computed(() => {
    const stops = this.planner.recipe()?.filters.stops ?? 0;
    return `${Math.min(stops / DARKEST_AT_STOPS, 1) * 100}%`;
  });

  protected toggleSetting(): void {
    this.isSetting.update((isSetting) => !isSetting);
  }

  protected stepLonger(): void {
    this.planner.setTime(longer(this.seconds()));
  }

  protected stepShorter(): void {
    this.planner.setTime(shorter(this.seconds()));
  }

  protected addSecond(): void {
    this.planner.setTime(oneSecondLonger(this.seconds()));
  }

  protected dropSecond(): void {
    this.planner.setTime(oneSecondShorter(this.seconds()));
  }
}
