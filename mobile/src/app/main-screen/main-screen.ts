import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { CameraSync } from '../camera/camera-sync';
import { syncNote } from '../camera/sync-note';
import { ShotPlanner } from '../shot-plan/shot-planner';
import { RecipeRows } from './recipe-rows';
import { TimePanel } from './time-panel';

const SYNC_AGE_TICK_MILLIS = 10_000;

/** The time you want, who chooses the rest, and what it takes to shoot it. */
@Component({
  selector: 'app-main-screen',
  imports: [TimePanel, RecipeRows],
  templateUrl: './main-screen.html',
  styleUrl: './main-screen.css',
  host: { '(document:visibilitychange)': 'updateNow()' },
})
export class MainScreen {
  protected readonly planner = inject(ShotPlanner);
  protected readonly camera = inject(CameraSync);
  protected readonly isAuto = computed(() => this.planner.plan().byHand === null);
  protected readonly isReading = computed(() => this.camera.status().kind === 'reading');
  protected readonly note = computed(() => syncNote(this.camera.status(), this.now()));

  private readonly now = signal(Date.now());

  constructor() {
    const ticker = setInterval(() => this.updateNow(), SYNC_AGE_TICK_MILLIS);
    inject(DestroyRef).onDestroy(() => clearInterval(ticker));
  }

  protected updateNow(): void {
    this.now.set(Date.now());
  }
}
