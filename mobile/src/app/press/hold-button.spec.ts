import { TestBed } from '@angular/core/testing';
import { HoldButton } from './hold-button';

describe('HoldButton', () => {
  const held = vi.fn();
  let button: HTMLButtonElement;

  beforeEach(() => {
    vi.useFakeTimers();
    held.mockReset();
    const fixture = TestBed.createComponent(HoldButton);
    fixture.componentInstance.held.subscribe(held);
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('button');
  });

  afterEach(() => vi.useRealTimers());

  it('ignores a tap', () => {
    button.dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(200);
    button.dispatchEvent(new Event('pointerup'));
    button.dispatchEvent(new MouseEvent('click', { detail: 1 }));
    vi.advanceTimersByTime(2000);

    expect(held).not.toHaveBeenCalled();
  });

  it('acts once it has been held long enough', () => {
    button.dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(800);

    expect(held).toHaveBeenCalledOnce();
  });

  it('acts on one press of the keyboard', () => {
    button.dispatchEvent(new MouseEvent('click', { detail: 0 }));

    expect(held).toHaveBeenCalledOnce();
  });
});
