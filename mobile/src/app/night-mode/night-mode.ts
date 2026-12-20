import { DOCUMENT, effect, inject } from '@angular/core';
import { Capacitor, SystemBars, SystemBarType } from '@capacitor/core';
import { ShotPlanner } from '../shot-plan/shot-planner';

/** Keeps the whole app in the colours that the settings ask for. They are in styles.css. */
export function followNightMode(): void {
  const { settings } = inject(ShotPlanner);
  const root = inject(DOCUMENT).documentElement;

  effect(() => {
    const { nightMode } = settings();
    root.classList.toggle('night', nightMode);
    void showStatusBar(!nightMode);
  });
}

/** Android draws its clock and icons in white, so at night they go. A swipe down shows them. */
async function showStatusBar(isShown: boolean): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const bar = { bar: SystemBarType.StatusBar };
  await (isShown ? SystemBars.show(bar) : SystemBars.hide(bar));
}
