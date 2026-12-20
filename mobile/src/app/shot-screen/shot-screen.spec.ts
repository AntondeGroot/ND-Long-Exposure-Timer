import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { ND_CAMERA, type ExposureState } from '../camera/nd-camera';
import { ShotScreen } from './shot-screen';

describe('ShotScreen', () => {
  const camera = { addListener: vi.fn(), getState: vi.fn(), cancel: vi.fn() };
  let fixture: ComponentFixture<ShotScreen>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: ND_CAMERA, useValue: camera }] });
  });

  it('picks up a running exposure halfway, as after the screen was off', async () => {
    const now = Date.now();

    await show({
      kind: 'open',
      openedAtEpochMillis: now - 80_000,
      closesAtEpochMillis: now + 220_000,
    });

    expect(text()).toContain('3:40');
    expect(text()).toContain('1:20 of 5:00');
    expect(text()).toContain('Hold to cancel');
  });

  it('offers no cancel once the shutter has closed', async () => {
    await show({ kind: 'writingFrame' });

    expect(text()).not.toContain('Hold to cancel');
  });

  it('never claims that the shutter closed when the camera stopped answering', async () => {
    await show({ kind: 'shutterStateUnknown', reason: '' });

    expect(text()).toContain('The shutter may still be open');
  });

  async function show(state: ExposureState): Promise<void> {
    camera.getState.mockResolvedValue(state);
    fixture = TestBed.createComponent(ShotScreen);
    await fixture.whenStable();
  }

  function text(): string {
    return fixture.nativeElement.textContent;
  }
});
