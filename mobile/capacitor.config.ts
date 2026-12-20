import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.antondegroot.ndtimer',
  appName: 'ND Timer',
  webDir: 'dist/nd-timer/browser',
  // Behind the page until it is drawn.
  backgroundColor: '#000000',
  // DARK is light icons, for the dark glass behind the status bar.
  plugins: { SystemBars: { style: 'DARK', initialViewportFitValueHint: 'cover' } },
};

export default config;
