import { Component, computed, inject, input } from '@angular/core';
import { formatExposure } from '../exposure/format-exposure';
import { directionInto, rangeLabel } from '../scenarios/time-range';
import { ShotPlanner } from '../shot-plan/shot-planner';

/** Glass this strong is drawn as dark as the panel gets: an ND8 and an ND1000 together. */
const DARKEST_AT_STOPS = 13;

/** The exposure time, behind glass: the panel darkens with the filters on the lens. */
@Component({
  selector: 'app-time-panel',
  templateUrl: './time-panel.html',
  styleUrl: './time-panel.css',
  host: { '[style.--density]': 'density()' },
})
export class TimePanel {
  readonly note = input.required<string>();

  protected readonly plan = inject(ShotPlanner).plan;
  protected readonly time = computed(() => formatExposure(this.plan().seconds));
  protected readonly aim = computed(() => {
    const range = this.plan().scenario.range;
    return range && `Aim for ${rangeLabel(range)}`;
  });
  protected readonly direction = computed(() => {
    const range = this.plan().scenario.range;
    return range && directionInto(range, this.plan().seconds);
  });
  protected readonly density = computed(() => {
    const stops = this.recipe()?.filters.stops ?? 0;
    return `${Math.min(stops / DARKEST_AT_STOPS, 1) * 100}%`;
  });

  private readonly recipe = inject(ShotPlanner).recipe;
}
