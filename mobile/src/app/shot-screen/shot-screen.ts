import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { CameraShot } from '../camera/camera-shot';
import { HoldButton } from '../press/hold-button';
import { ShotPlanner } from '../shot-plan/shot-planner';
import { clock, secondsUntil } from './clock';

const TICK_MILLIS = 200;

/**
 * The shot from SHOOT until the frame is saved, or until a failure has been read. It only
 * draws the time that is left: the native service keeps the time and closes the shutter.
 */
@Component({
  selector: 'app-shot-screen',
  imports: [HoldButton],
  templateUrl: './shot-screen.html',
  styleUrl: './shot-screen.css',
})
export class ShotScreen {
  protected readonly shot = inject(CameraShot);
  protected readonly plan = inject(ShotPlanner).plan;

  protected readonly secondsToOpen = computed(() => {
    const state = this.shot.state();
    return state.kind === 'delaying' ? secondsUntil(state.opensAtEpochMillis, this.now()) : 0;
  });

  protected readonly exposure = computed(() => {
    const state = this.shot.state();
    if (state.kind !== 'open') return null;
    const total = secondsUntil(state.closesAtEpochMillis, state.openedAtEpochMillis);
    const left = Math.min(total, secondsUntil(state.closesAtEpochMillis, this.now()));
    return {
      left: clock(left),
      elapsed: clock(total - left),
      total: clock(total),
      done: (total - left) / total,
    };
  });

  private readonly now = signal(Date.now());

  constructor() {
    const ticker = setInterval(() => this.now.set(Date.now()), TICK_MILLIS);
    inject(DestroyRef).onDestroy(() => clearInterval(ticker));
  }
}
