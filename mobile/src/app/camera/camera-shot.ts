import { computed, DestroyRef, DOCUMENT, inject, Injectable, signal } from '@angular/core';
import { ND_CAMERA, type ExposureState, type ShotRequest } from './nd-camera';

/** The states that leave nothing to tell: the photographer can go on with the next shot. */
const NOTHING_TO_SHOW: ReadonlySet<ExposureState['kind']> = new Set(['idle', 'done', 'cancelled']);

/**
 * The running shot, as the native service reports it. The service owns the shot; this
 * only follows it, and asks again after the screen has been off.
 */
@Injectable({ providedIn: 'root' })
export class CameraShot {
  private readonly camera = inject(ND_CAMERA);
  private readonly currentState = signal<ExposureState>({ kind: 'idle' });

  readonly state = this.currentState.asReadonly();
  readonly needsScreen = computed(() => !NOTHING_TO_SHOW.has(this.state().kind));

  constructor() {
    const document = inject(DOCUMENT);
    const refresh = () => void this.refresh();
    document.addEventListener('visibilitychange', refresh);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('visibilitychange', refresh));

    void this.camera.addListener('exposureState', (state) => this.currentState.set(state));
    refresh();
  }

  /** Counts as opening from the press, so that a second press finds no button. */
  async shoot(request: ShotRequest): Promise<void> {
    this.currentState.set({ kind: 'opening' });
    try {
      await this.camera.shoot(request);
    } catch (error) {
      this.currentState.set({ kind: 'notStarted', reason: String(error) });
    }
  }

  cancel(): Promise<void> {
    return this.camera.cancel();
  }

  /** The photographer has read that the shot failed. */
  dismiss(): Promise<void> {
    this.currentState.set({ kind: 'idle' });
    return this.camera.dismiss();
  }

  private async refresh(): Promise<void> {
    this.currentState.set(await this.camera.getState());
  }
}
