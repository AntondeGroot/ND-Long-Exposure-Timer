import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.antondegroot.ndtimer',
  appName: 'ND Timer',
  webDir: 'dist/nd-timer/browser',
  // DARK is light icons, for the dark glass behind the status bar.
  plugins: { SystemBars: { style: 'DARK', initialViewportFitValueHint: 'cover' } },
};

export default config;
