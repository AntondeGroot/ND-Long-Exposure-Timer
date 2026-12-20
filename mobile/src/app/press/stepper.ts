import { Component, input, output } from '@angular/core';
import { RepeatOnHold } from './repeat-on-hold';

/** A value with a button on either side, for values that move along a ladder. */
@Component({
  selector: 'app-stepper',
  imports: [RepeatOnHold],
  template: `
    <button type="button" appRepeatOnHold [attr.aria-label]="lower()" (click)="step.emit(-1)">
      −
    </button>
    <span>{{ value() }}</span>
    <button type="button" appRepeatOnHold [attr.aria-label]="higher()" (click)="step.emit(1)">
      +
    </button>
  `,
  styleUrl: './stepper.css',
})
export class Stepper {
  readonly value = input.required<string | number>();
  /** What the two buttons do, for a screen reader. */
  readonly lower = input.required<string>();
  readonly higher = input.required<string>();

  readonly step = output<1 | -1>();
}
