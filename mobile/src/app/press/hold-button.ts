import { Component, DestroyRef, inject, output, signal } from '@angular/core';

const HOLD_MILLIS = 800;

/**
 * A button that has to be held, for something a stray touch must not do. The keyboard and
 * a screen reader press it once: they do not brush against it in a pocket.
 */
@Component({
  selector: 'app-hold-button',
  template: `
    <button
      type="button"
      [class.holding]="isHolding()"
      [style.--hold]="holdTime"
      (pointerdown)="start()"
      (pointerup)="stop()"
      (pointerleave)="stop()"
      (pointercancel)="stop()"
      (contextmenu)="$event.preventDefault()"
      (click)="pressWithoutPointer($event)"
    >
      <ng-content />
    </button>
  `,
  styleUrl: './hold-button.css',
})
export class HoldButton {
  readonly held = output<void>();

  protected readonly holdTime = `${HOLD_MILLIS}ms`;
  protected readonly isHolding = signal(false);

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected start(): void {
    this.isHolding.set(true);
    this.timer = setTimeout(() => this.finish(), HOLD_MILLIS);
  }

  protected stop(): void {
    clearTimeout(this.timer);
    this.isHolding.set(false);
  }

  /** A click that came from a pointer has a click count; one from the keyboard has none. */
  protected pressWithoutPointer(click: MouseEvent): void {
    if (click.detail === 0) this.finish();
  }

  private finish(): void {
    this.stop();
    this.held.emit();
  }
}
