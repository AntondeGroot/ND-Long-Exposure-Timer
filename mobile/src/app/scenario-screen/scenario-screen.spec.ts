import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ShotPlanner } from '../shot-plan/shot-planner';
import { ScenarioScreen } from './scenario-screen';

describe('ScenarioScreen', () => {
  const back = vi.fn();
  let buttons: HTMLButtonElement[];

  beforeEach(async () => {
    back.mockReset();
    TestBed.configureTestingModule({ providers: [{ provide: Location, useValue: { back } }] });
    const fixture = TestBed.createComponent(ScenarioScreen);
    await fixture.whenStable();
    buttons = [...fixture.nativeElement.querySelectorAll('button')];
  });

  it('sets the time of the scenario that is chosen, and goes back', () => {
    button('RIVER').click();

    expect(TestBed.inject(ShotPlanner).plan()).toMatchObject({
      scenario: { name: 'RIVER' },
      seconds: 4,
    });
    expect(back).toHaveBeenCalledOnce();
  });

  it('changes nothing on the way back', () => {
    const before = TestBed.inject(ShotPlanner).plan();

    button('Back').click();

    expect(TestBed.inject(ShotPlanner).plan()).toBe(before);
    expect(back).toHaveBeenCalledOnce();
  });

  function button(name: string): HTMLButtonElement {
    return buttons.find((candidate) => candidate.textContent?.includes(name))!;
  }
});
