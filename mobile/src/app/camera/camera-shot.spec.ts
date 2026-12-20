import { TestBed } from '@angular/core/testing';
import { CameraShot } from './camera-shot';
import { ND_CAMERA, type ExposureState } from './nd-camera';

const REQUEST = { exposureMillis: 1000, delayMillis: 0 };

describe('CameraShot', () => {
  const camera = {
    addListener: vi.fn(),
    getState: vi.fn<() => Promise<ExposureState>>(),
    shoot: vi.fn(),
    dismiss: vi.fn(),
  };
  let shot: CameraShot;

  beforeEach(async () => {
    vi.resetAllMocks();
    camera.getState.mockResolvedValue({ kind: 'idle' });
    TestBed.configureTestingModule({ providers: [{ provide: ND_CAMERA, useValue: camera }] });
    shot = TestBed.inject(CameraShot);
    await Promise.resolve();
  });

  it('follows the native service, and needs no screen once the shot is done', () => {
    const [, report] = camera.addListener.mock.calls[0];

    report({ kind: 'writingFrame' });
    expect(shot.needsScreen()).toBe(true);

    report({ kind: 'done' });
    expect(shot.needsScreen()).toBe(false);
  });

  it('asks where the shot is when the app comes back into view', async () => {
    camera.getState.mockResolvedValue({ kind: 'writingFrame' });

    document.dispatchEvent(new Event('visibilitychange'));

    await vi.waitFor(() => expect(shot.state().kind).toBe('writingFrame'));
  });

  it('says the shutter did not open when the service could not start, until that is read', async () => {
    camera.shoot.mockRejectedValue(new Error('refused'));

    await shot.shoot(REQUEST);
    expect(shot.state().kind).toBe('notStarted');

    await shot.dismiss();
    expect(shot.needsScreen()).toBe(false);
    expect(camera.dismiss).toHaveBeenCalledOnce();
  });
});
