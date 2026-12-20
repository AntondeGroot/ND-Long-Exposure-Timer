import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CameraShot } from './camera/camera-shot';
import { followNightMode } from './night-mode/night-mode';
import { ShotScreen } from './shot-screen/shot-screen';

/** A running shot covers whichever screen is open, also when the app starts during one. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ShotScreen],
  template: `
    <div [inert]="shot.needsScreen()"><router-outlet /></div>
    @if (shot.needsScreen()) {
      <app-shot-screen />
    }
  `,
})
export class App {
  protected readonly shot = inject(CameraShot);

  constructor() {
    followNightMode();
  }
}
