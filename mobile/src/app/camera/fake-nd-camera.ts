import { WebPlugin } from '@capacitor/core';
import type { Exposure } from '../exposure/exposure-maths';
import type { ExposureState, NdCameraPlugin } from './nd-camera';

/** Stands in for the Kotlin plugin in a desktop browser, with the same dusk scene. */
export class FakeNdCamera extends WebPlugin implements NdCameraPlugin {
  async readExposure(): Promise<Exposure> {
    return { iso: 100, aperture: 11, shutterSeconds: 1 / 60 };
  }

  async shoot(): Promise<void> {
    throw this.unimplemented('Shooting only works on the phone.');
  }

  async cancel(): Promise<void> {
    throw this.unimplemented('Shooting only works on the phone.');
  }

  async getState(): Promise<ExposureState> {
    return { kind: 'idle' };
  }
}
