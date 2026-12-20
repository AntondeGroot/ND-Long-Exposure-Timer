import { Location } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { SCENARIOS, type Scenario } from '../scenarios/scenario';
import { rangeLabel } from '../scenarios/time-range';
import { ShotPlanner } from '../shot-plan/shot-planner';
import { SubScreen } from '../sub-screen/sub-screen';

/** Every scenario with the times it wants. Choosing one sets its time and goes back. */
@Component({
  selector: 'app-scenario-screen',
  imports: [SubScreen],
  templateUrl: './scenario-screen.html',
  styleUrl: './scenario-screen.css',
})
export class ScenarioScreen {
  private readonly planner = inject(ShotPlanner);
  private readonly location = inject(Location);

  protected readonly scenarios = SCENARIOS;
  protected readonly chosen = computed(() => this.planner.plan().scenario);

  protected times({ range }: Scenario): string {
    return range ? rangeLabel(range) : 'Timer only';
  }

  protected choose(scenario: Scenario): void {
    this.planner.chooseScenario(scenario);
    this.location.back();
  }
}
