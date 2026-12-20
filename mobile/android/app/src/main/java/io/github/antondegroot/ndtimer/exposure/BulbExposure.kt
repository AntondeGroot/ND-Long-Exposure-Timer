package io.github.antondegroot.ndtimer.exposure

import io.github.antondegroot.ndtimer.camera.CameraException
import io.github.antondegroot.ndtimer.camera.CameraSession
import io.github.antondegroot.ndtimer.camera.CameraSettings
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import kotlin.time.Duration

/**
 * One bulb exposure: wait for the tripod to go still, open the shutter, hold it for the time
 * asked, close it, and wait for the frame to be written.
 *
 * Once the shutter has opened, it gets closed whatever happens next, cancellation included.
 */
class BulbExposure(
    private val camera: CameraSession,
    private val clock: BootClock,
    private val report: (ExposureState) -> Unit,
) {
    suspend fun run(request: ShotRequest) {
        waitForTheTripod(request.delay)
        report(ExposureState.Opening)
        if (!openShutter(request.settings)) return
        holdOpen(request.exposure)
        closeShutter(ExposureState.Done)
    }

    private suspend fun waitForTheTripod(delay: Duration) {
        if (delay <= Duration.ZERO) return
        val opensAt = clock.millis() + delay.inWholeMilliseconds
        report(ExposureState.Delaying(opensAt))
        try {
            waitUntil(opensAt)
        } catch (cancellation: CancellationException) {
            report(ExposureState.Cancelled)
            throw cancellation
        }
    }

    /** Not cancellable: called off halfway, nobody would know whether to close the shutter. */
    private suspend fun openShutter(settings: CameraSettings?): Boolean =
        withContext(NonCancellable) {
            try {
                settings?.let { camera.apply(it) }
                camera.openShutter()
                true
            } catch (failure: CameraException) {
                report(ExposureState.NotStarted(failure.message.orEmpty()))
                false
            }
        }

    private suspend fun holdOpen(exposure: Duration) {
        val openedAt = clock.millis()
        val closesAt = openedAt + exposure.inWholeMilliseconds
        report(ExposureState.Open(openedAt, closesAt))
        try {
            waitUntil(closesAt)
        } catch (cancellation: CancellationException) {
            withContext(NonCancellable) { closeShutter(ExposureState.Cancelled) }
            throw cancellation
        }
    }

    /** Re-reads the boot clock after every wait, so time asleep counts towards the shot. */
    private suspend fun waitUntil(moment: Long) {
        while (true) {
            val remaining = moment - clock.millis()
            if (remaining <= 0) return
            delay(remaining.coerceAtMost(LONGEST_SINGLE_WAIT_MILLIS))
        }
    }

    private suspend fun closeShutter(outcome: ExposureState) {
        try {
            camera.closeShutter()
            report(ExposureState.WritingFrame)
            camera.awaitFrameWritten()
            report(outcome)
        } catch (failure: CameraException) {
            report(ExposureState.ShutterStateUnknown(failure.message.orEmpty()))
        }
    }

    private companion object {
        const val LONGEST_SINGLE_WAIT_MILLIS = 1_000L
    }
}
