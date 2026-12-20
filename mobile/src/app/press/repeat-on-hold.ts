import { DestroyRef, Directive, ElementRef, inject } from '@angular/core';

const HOLD_BEFORE_REPEAT_MILLIS = 400;
const REPEAT_EVERY_MILLIS = 100;

/** Keeps pressing a button for as long as it is held: an hour is many steps away. */
@Directive({
  selector: 'button[appRepeatOnHold]',
  host: {
    '(pointerdown)': 'startHolding()',
    // On the window: a button that becomes disabled under the finger gets no pointerup.
    '(window:pointerup)': 'stopHolding()',
    '(window:pointercancel)': 'stopHolding()',
    '(contextmenu)': '$event.preventDefault()',
  },
})
export class RepeatOnHold {
  private readonly button: HTMLButtonElement = inject(ElementRef).nativeElement;
  private timer?: ReturnType<typeof setTimeout>;
  private hasRepeated = false;
  private isRepeating = false;

  constructor() {
    this.button.addEventListener('click', (event) => this.dropClickOfRelease(event), {
      capture: true,
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected startHolding(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.repeat(), HOLD_BEFORE_REPEAT_MILLIS);
  }

  protected stopHolding(): void {
    clearTimeout(this.timer);
    // The browser's own click comes right after this, so it can still see the flag.
    setTimeout(() => (this.hasRepeated = false));
  }

  private repeat(): void {
    this.hasRepeated = true;
    this.isRepeating = true;
    this.button.click();
    this.isRepeating = false;
    this.timer = setTimeout(() => this.repeat(), REPEAT_EVERY_MILLIS);
  }

  /** Letting go also clicks, which would land one step past where the finger stopped. */
  private dropClickOfRelease(event: Event): void {
    if (this.hasRepeated && !this.isRepeating) event.stopImmediatePropagation();
  }
}
