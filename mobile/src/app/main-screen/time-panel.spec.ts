import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ShotPlanner } from '../shot-plan/shot-planner';
import { TimePanel } from './time-panel';

describe('TimePanel', () => {
  let fixture: ComponentFixture<TimePanel>;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(TimePanel);
    fixture.componentRef.setInput('note', '');
    await fixture.whenStable();
  });

  it('has nothing that moves the time until it is tapped', () => {
    expect(buttonNames()).toEqual(['1.0 s']);
  });

  it('steps along the dial and by the second', async () => {
    await press('1.0 s');
    await press('Longer');
    expect(seconds()).toBe(1.3);

    await press('+1 s');
    expect(seconds()).toBe(2.3);

    await press('Shorter');
    expect(seconds()).toBe(2);
  });

  it('does not offer a second where that would be a jump of stops', async () => {
    await press('1.0 s');

    // One second down from 1 s is the far end of the dial.
    expect(button('−1 s').disabled).toBe(true);
    expect(button('+1 s').disabled).toBe(false);
  });

  it('is left with Done', async () => {
    await press('1.0 s');
    await press('Done');

    expect(buttonNames()).toEqual(['1.0 s']);
  });

  function seconds(): number {
    return TestBed.inject(ShotPlanner).plan().seconds;
  }

  function buttons(): HTMLButtonElement[] {
    return [...fixture.nativeElement.querySelectorAll('button')];
  }

  function nameOf(candidate: HTMLButtonElement): string {
    return candidate.ariaLabel ?? candidate.textContent!.trim();
  }

  function buttonNames(): string[] {
    return buttons().map(nameOf);
  }

  function button(name: string): HTMLButtonElement {
    return buttons().find((candidate) => nameOf(candidate) === name)!;
  }

  async function press(name: string): Promise<void> {
    button(name).click();
    await fixture.whenStable();
  }
});
