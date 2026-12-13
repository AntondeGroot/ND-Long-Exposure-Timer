import { Component, computed, OnDestroy, OnInit, signal } from '@angular/core';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { NdCamera, type ExposureState } from './camera/nd-camera';

const TEST_DURATIONS_MILLIS = [30_000, 120_000, 600_000];
const COUNTDOWN_TICK_MILLIS = 250;
const MILLIS_PER_SECOND = 1_000;
const RUNNING: ReadonlySet<ExposureState['kind']> = new Set(['opening', 'open', 'writingFrame']);

/** A bare screen to drive the native plugin until the real recipe screen is built. */
@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, OnDestroy {
  protected readonly durations = TEST_DURATIONS_MILLIS;
  protected readonly chosen = signal(TEST_DURATIONS_MILLIS[0]);
  protected readonly state = signal<ExposureState>({ kind: 'idle' });
  protected readonly running = computed(() => RUNNING.has(this.state().kind));
  protected readonly secondsLeft = computed(() => secondsUntil(this.state(), this.now()));

  private readonly now = signal(Date.now());
  private ticker?: ReturnType<typeof setInterval>;
  private listener?: PluginListenerHandle;

  async ngOnInit(): Promise<void> {
    this.ticker = setInterval(() => this.now.set(Date.now()), COUNTDOWN_TICK_MILLIS);
    if (!Capacitor.isNativePlatform()) return;
    this.listener = await NdCamera.addListener('exposureState', (state) => this.state.set(state));
    this.state.set(await NdCamera.getState());
  }

  ngOnDestroy(): void {
    clearInterval(this.ticker);
    void this.listener?.remove();
  }

  protected shoot(): Promise<void> {
    return NdCamera.shoot({ millis: this.chosen() });
  }

  protected cancel(): Promise<void> {
    return NdCamera.cancel();
  }
}

function secondsUntil(state: ExposureState, now: number): number {
  if (state.kind !== 'open') return 0;
  return Math.ceil(Math.max(0, state.closesAtEpochMillis - now) / MILLIS_PER_SECOND);
}
