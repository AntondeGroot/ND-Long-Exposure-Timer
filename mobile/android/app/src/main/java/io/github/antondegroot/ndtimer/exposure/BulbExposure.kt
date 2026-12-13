package io.github.antondegroot.ndtimer.exposure

import io.github.antondegroot.ndtimer.camera.CameraException
import io.github.antondegroot.ndtimer.camera.CameraSession
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import kotlin.time.Duration

/**
 * One bulb exposure: open the shutter, hold it for the time asked, close it, and wait for
 * the frame to be written.
 *
 * Once the shutter has opened, it gets closed whatever happens next, cancellation included.
 */
class BulbExposure(
    private val camera: CameraSession,
    private val clock: BootClock,
    private val report: (ExposureState) -> Unit,
) {
    suspend fun run(duration: Duration) {
        if (!openShutter()) return
        val closesAt = clock.millis() + duration.inWholeMilliseconds
        report(ExposureState.Open(closesAt))
        try {
            holdOpenUntil(closesAt)
        } catch (cancellation: CancellationException) {
            withContext(NonCancellable) { closeShutter(ExposureState.Cancelled) }
            throw cancellation
        }
        closeShutter(ExposureState.Done)
    }

    private suspend fun openShutter(): Boolean =
        try {
            camera.openShutter()
            true
        } catch (failure: CameraException) {
            report(ExposureState.NotStarted(failure.message.orEmpty()))
            false
        }

    /** Re-reads the boot clock after every wait, so time asleep counts towards the shot. */
    private suspend fun holdOpenUntil(closesAt: Long) {
        while (true) {
            val remaining = closesAt - clock.millis()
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
