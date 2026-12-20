import { Location } from '@angular/common';
import { Component, inject, input } from '@angular/core';

/** A screen opened from the main one: its name on top, and the way back at the bottom. */
@Component({
  selector: 'app-sub-screen',
  template: `
    <h1>{{ heading() }}</h1>
    <main><ng-content /></main>
    <footer><button type="button" (click)="location.back()">Back</button></footer>
  `,
  styleUrl: './sub-screen.css',
})
export class SubScreen {
  readonly heading = input.required<string>();

  protected readonly location = inject(Location);
}
