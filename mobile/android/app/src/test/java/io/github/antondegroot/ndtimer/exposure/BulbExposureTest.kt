package io.github.antondegroot.ndtimer.exposure

import io.github.antondegroot.ndtimer.camera.CameraException
import io.github.antondegroot.ndtimer.camera.CameraSession
import io.github.antondegroot.ndtimer.camera.CameraSettings
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Test
import kotlin.time.Duration
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Duration.Companion.seconds

@OptIn(ExperimentalCoroutinesApi::class)
class BulbExposureTest {
    private val camera = RecordingCamera()
    private val reported = mutableListOf<ExposureState>()

    private fun TestScope.exposure() = BulbExposure(camera, BootClock { testScheduler.currentTime }, reported::add)

    @Test
    fun the_exposure_is_counted_from_the_shutter_and_not_from_the_press() =
        runTest {
            exposure().run(shot(10.minutes, delay = 8.seconds))

            val opened = 8_000L
            assertEquals(
                listOf(
                    ExposureState.Delaying(opensAt = opened),
                    ExposureState.Opening,
                    ExposureState.Open(openedAt = opened, closesAt = opened + 600_000),
                    ExposureState.WritingFrame,
                    ExposureState.Done,
                ),
                reported,
            )
            assertEquals(opened + 600_000, testScheduler.currentTime)
        }

    @Test
    fun cancelling_during_the_delay_never_opens_the_shutter() =
        runTest {
            val shot = launch { exposure().run(shot(10.minutes, delay = 8.seconds)) }
            advanceTimeBy(5.seconds)

            shot.cancel()
            runCurrent()

            assertEquals(emptyList<String>(), camera.calls)
            assertEquals(ExposureState.Cancelled, reported.last())
        }

    @Test
    fun cancelling_while_open_still_closes_the_shutter() =
        runTest {
            val shot = launch { exposure().run(shot(10.minutes)) }
            advanceTimeBy(30.seconds)

            shot.cancel()
            runCurrent()

            assertEquals(listOf("open", "close", "frame written"), camera.calls)
            assertEquals(ExposureState.Cancelled, reported.last())
        }

    @Test
    fun cancelling_while_the_shutter_is_opening_still_closes_it() =
        runTest {
            camera.opensIn = 2.seconds
            val shot = launch { exposure().run(shot(10.minutes)) }
            advanceTimeBy(1.seconds)

            shot.cancel()
            shot.join()

            assertEquals(listOf("open", "close", "frame written"), camera.calls)
            assertEquals(ExposureState.Cancelled, reported.last())
        }

    @Test
    fun settings_are_on_the_camera_before_the_shutter_opens() =
        runTest {
            exposure().run(shot(1.minutes, settings = CameraSettings(800, 2.8)))

            assertEquals(listOf("iso 800 f/2.8", "open"), camera.calls.take(2))
        }

    @Test
    fun a_camera_that_does_not_open_ends_the_shot_there() =
        runTest {
            camera.failure = CameraException("no camera")

            exposure().run(shot(1.minutes))

            assertEquals(ExposureState.NotStarted("no camera"), reported.last())
            assertEquals(0L, testScheduler.currentTime)
        }
}

private fun shot(exposure: Duration, delay: Duration = Duration.ZERO, settings: CameraSettings? = null) =
    ShotRequest(exposure, delay, settings)

/** A camera that remembers what it was asked to do, in order. */
private class RecordingCamera : CameraSession {
    val calls = mutableListOf<String>()
    var opensIn = Duration.ZERO
    var failure: CameraException? = null

    override suspend fun apply(settings: CameraSettings) {
        calls += "iso ${settings.iso} f/${settings.aperture}"
    }

    override suspend fun openShutter() {
        failure?.let { throw it }
        delay(opensIn)
        calls += "open"
    }

    override suspend fun closeShutter() {
        calls += "close"
    }

    override suspend fun awaitFrameWritten() {
        calls += "frame written"
    }
}
