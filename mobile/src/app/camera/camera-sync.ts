import { inject, Injectable, signal } from '@angular/core';
import { ShotPlanner } from '../shot-plan/shot-planner';
import { ND_CAMERA } from './nd-camera';

export type SyncStatus =
  | { kind: 'never' }
  | { kind: 'reading' }
  | { kind: 'synced'; atEpochMillis: number }
  | { kind: 'failed' };

/** SYNC: reads the scene off the camera and hands it to the plan. */
@Injectable({ providedIn: 'root' })
export class CameraSync {
  private readonly camera = inject(ND_CAMERA);
  private readonly planner = inject(ShotPlanner);
  private readonly currentStatus = signal<SyncStatus>({ kind: 'never' });

  readonly status = this.currentStatus.asReadonly();

  /** A failed read leaves the last reading in the plan; the status says it failed. */
  async sync(): Promise<void> {
    this.currentStatus.set({ kind: 'reading' });
    try {
      this.planner.sync(await this.camera.readExposure());
      this.currentStatus.set({ kind: 'synced', atEpochMillis: Date.now() });
    } catch (error) {
      console.error('SYNC failed', error);
      this.currentStatus.set({ kind: 'failed' });
    }
  }
}
