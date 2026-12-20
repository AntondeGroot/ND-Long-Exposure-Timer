import { InjectionToken } from '@angular/core';
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import type { Exposure } from '../exposure/exposure-maths';

/**
 * Where a shot is. Mirrors ExposureState in the native plugin, which owns the shot:
 * the WebView is paused while the screen is off, so nothing here keeps time.
 */
export type ExposureState =
  | { kind: 'idle' }
  | { kind: 'opening' }
  | { kind: 'open'; closesAtEpochMillis: number }
  | { kind: 'writingFrame' }
  | { kind: 'done' }
  | { kind: 'cancelled' }
  | { kind: 'notStarted'; reason: string }
  | { kind: 'shutterStateUnknown'; reason: string };

export interface NdCameraPlugin {
  /** The ISO, aperture and shutter the camera is metering now. */
  readExposure(): Promise<Exposure>;
  shoot(options: { millis: number }): Promise<void>;
  cancel(): Promise<void>;
  /** The state now, for a screen that was away while the shot ran. */
  getState(): Promise<ExposureState>;
  addListener(
    event: 'exposureState',
    listener: (state: ExposureState) => void,
  ): Promise<PluginListenerHandle>;
}

const NdCamera = registerPlugin<NdCameraPlugin>('NdCamera', {
  web: () => import('./fake-nd-camera').then(({ FakeNdCamera }) => new FakeNdCamera()),
});

/** Injected rather than imported, so that a test can bring its own camera. */
export const ND_CAMERA = new InjectionToken<NdCameraPlugin>('NdCamera', {
  providedIn: 'root',
  factory: () => NdCamera,
});
