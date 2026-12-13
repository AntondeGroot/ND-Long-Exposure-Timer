import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';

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
  shoot(options: { millis: number }): Promise<void>;
  cancel(): Promise<void>;
  /** The state now, for a screen that was away while the shot ran. */
  getState(): Promise<ExposureState>;
  addListener(
    event: 'exposureState',
    listener: (state: ExposureState) => void,
  ): Promise<PluginListenerHandle>;
}

export const NdCamera = registerPlugin<NdCameraPlugin>('NdCamera');
