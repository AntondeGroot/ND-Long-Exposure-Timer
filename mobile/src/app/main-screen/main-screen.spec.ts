import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ND_CAMERA } from '../camera/nd-camera';
import { MainScreen } from './main-screen';

const DUSK = { iso: 100, aperture: 11, shutterSeconds: 1 / 60 };

describe('MainScreen', () => {
  const readExposure = vi.fn();
  const shoot = vi.fn();
  const getState = vi.fn().mockResolvedValue({ kind: 'idle' });
  let fixture: ComponentFixture<MainScreen>;

  beforeEach(() => {
    readExposure.mockReset().mockResolvedValue(DUSK);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ND_CAMERA, useValue: { readExposure, shoot, getState, addListener: vi.fn() } },
      ],
    });
    fixture = TestBed.createComponent(MainScreen);
  });

  afterEach(() => vi.restoreAllMocks());

  it('shows dashes rather than a recipe until the camera has been read', async () => {
    await fixture.whenStable();

    expect(text()).toContain('Not synced');
    expect(row('Filters')).toBe('--');
  });

  it('shows the recipe for the scene that SYNC read', async () => {
    await press('Sync');

    expect(text()).toContain('Synced now');
    expect(row('Base')).toBe('1/60 s');
    expect(row('Filters')).toBe('ND64');
  });

  it('steps the ISO by hand on MANUAL', async () => {
    await press('Sync');
    await press('Manual');
    await press('Higher ISO');

    expect(row('ISO')).toContain('125');
    expect(row('Deviation')).toBe('+0.2st');
  });

  it('keeps the last recipe and says so when the camera does not answer', async () => {
    await press('Sync');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    readExposure.mockRejectedValue(new Error('no camera'));

    await press('Sync');

    expect(text()).toContain('Camera did not answer');
    expect(row('Filters')).toBe('ND64');
  });

  it('shoots the time on screen, also without a SYNC', async () => {
    await press('Shoot');

    expect(shoot).toHaveBeenCalledWith({ exposureMillis: 1000, delayMillis: 8000 });
  });

  function text(): string {
    return fixture.nativeElement.textContent;
  }

  function row(label: string): string | undefined {
    const terms: HTMLElement[] = [...fixture.nativeElement.querySelectorAll('dt')];
    return terms
      .find((term) => term.textContent === label)
      ?.nextElementSibling?.textContent?.trim();
  }

  async function press(name: string): Promise<void> {
    await fixture.whenStable();
    const buttons: HTMLButtonElement[] = [...fixture.nativeElement.querySelectorAll('button')];
    buttons.find((button) => (button.ariaLabel ?? button.textContent?.trim()) === name)!.click();
    await fixture.whenStable();
  }
});
