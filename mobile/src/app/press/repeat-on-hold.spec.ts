import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RepeatOnHold } from './repeat-on-hold';

@Component({
  imports: [RepeatOnHold],
  template: '<button appRepeatOnHold (click)="presses = presses + 1"></button>',
})
class Host {
  presses = 0;
}

describe('RepeatOnHold', () => {
  let host: Host;
  let button: HTMLButtonElement;

  beforeEach(() => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    button = fixture.nativeElement.querySelector('button');
  });

  afterEach(() => vi.useRealTimers());

  it('counts a short press once', () => {
    hold(100);

    expect(host.presses).toBe(1);
  });

  it('repeats while held, and letting go adds nothing', () => {
    hold(650);

    // At 400, 500 and 600 ms.
    expect(host.presses).toBe(3);
  });

  it('counts the next short press after a hold', () => {
    hold(650);
    hold(100);

    expect(host.presses).toBe(4);
  });

  function hold(millis: number): void {
    button.dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(millis);
    window.dispatchEvent(new Event('pointerup'));
    button.click();
    vi.advanceTimersByTime(1);
  }
});
