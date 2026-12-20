import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatExposure } from '../exposure/format-exposure';
import { filterLabel } from '../filters/filter-choice';
import { RepeatOnHold } from '../press/repeat-on-hold';
import { APERTURES, STANDARD_ISOS, stepped } from '../recipe/camera-ladders';
import { errorLabel } from '../recipe/recipe';
import { ShotPlanner } from '../shot-plan/shot-planner';

const NO_VALUE = '--';

/** Where the scene was, and the ISO, aperture and filters that turn it into the time. */
@Component({
  selector: 'app-recipe-rows',
  imports: [RouterLink, RepeatOnHold],
  templateUrl: './recipe-rows.html',
  styleUrl: './recipe-rows.css',
})
export class RecipeRows {
  private readonly planner = inject(ShotPlanner);

  protected readonly plan = this.planner.plan;

  protected readonly base = computed(() => {
    const metered = this.plan().metered;
    return metered ? formatExposure(metered.shutterSeconds) : NO_VALUE;
  });
  protected readonly iso = computed(() => this.planner.recipe()?.iso ?? NO_VALUE);
  protected readonly aperture = computed(() => {
    const recipe = this.planner.recipe();
    return recipe ? `f/${recipe.aperture}` : NO_VALUE;
  });
  protected readonly filters = computed(() => {
    if (!this.plan().scenario.usesFilters) return 'Not used';
    const recipe = this.planner.recipe();
    return recipe ? filterLabel(recipe.filters) : NO_VALUE;
  });
  protected readonly deviation = computed(() => {
    const recipe = this.planner.recipe();
    return recipe ? errorLabel(recipe) : NO_VALUE;
  });

  protected stepIso(iso: number, direction: 1 | -1): void {
    this.planner.setOnCamera({ iso: stepped(STANDARD_ISOS, iso, direction) });
  }

  protected stepAperture(aperture: number, direction: 1 | -1): void {
    this.planner.setOnCamera({ aperture: stepped(APERTURES, aperture, direction) });
  }
}
