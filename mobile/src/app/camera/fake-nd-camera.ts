import { WebPlugin } from '@capacitor/core';
import type { Exposure } from '../exposure/exposure-maths';
import type { ExposureState, NdCameraPlugin, ShotRequest } from './nd-camera';

const FRAME_WRITE_MILLIS = 3_000;

/** Stands in for the Kotlin plugin in a desktop browser: the same dusk scene, and no camera. */
class FakeNdCamera extends WebPlugin implements NdCameraPlugin {
  private state: ExposureState = { kind: 'idle' };
  private nextStep?: ReturnType<typeof setTimeout>;

  async readExposure(): Promise<Exposure> {
    return { iso: 100, aperture: 11, shutterSeconds: 1 / 60 };
  }

  async shoot({ exposureMillis, delayMillis }: ShotRequest): Promise<void> {
    this.report({ kind: 'delaying', opensAtEpochMillis: Date.now() + delayMillis });
    this.after(delayMillis, () => this.open(exposureMillis));
  }

  async cancel(): Promise<void> {
    clearTimeout(this.nextStep);
    this.report({ kind: 'cancelled' });
  }

  async dismiss(): Promise<void> {
    this.report({ kind: 'idle' });
  }

  async getState(): Promise<ExposureState> {
    return this.state;
  }

  private open(exposureMillis: number): void {
    const openedAtEpochMillis = Date.now();
    const closesAtEpochMillis = openedAtEpochMillis + exposureMillis;
    this.report({ kind: 'open', openedAtEpochMillis, closesAtEpochMillis });
    this.after(exposureMillis, () => this.writeFrame());
  }

  private writeFrame(): void {
    this.report({ kind: 'writingFrame' });
    this.after(FRAME_WRITE_MILLIS, () => this.report({ kind: 'done' }));
  }

  private after(millis: number, step: () => void): void {
    this.nextStep = setTimeout(step, millis);
  }

  private report(state: ExposureState): void {
    this.state = state;
    this.notifyListeners('exposureState', state);
  }
}

/** One for the whole app: Capacitor may load this more than once while the app starts. */
export const fakeNdCamera = new FakeNdCamera();
