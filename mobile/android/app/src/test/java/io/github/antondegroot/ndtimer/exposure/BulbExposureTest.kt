package io.github.antondegroot.ndtimer.exposure

import io.github.antondegroot.ndtimer.camera.CameraSession
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Test
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Duration.Companion.seconds

@OptIn(ExperimentalCoroutinesApi::class)
class BulbExposureTest {
    private val camera = RecordingCamera()
    private val reported = mutableListOf<ExposureState>()

    private fun TestScope.exposure() = BulbExposure(camera, BootClock { testScheduler.currentTime }, reported::add)

    @Test
    fun cancelling_while_open_still_closes_the_shutter() =
        runTest {
            val shot = launch { exposure().run(10.minutes) }
            advanceTimeBy(30.seconds)

            shot.cancel()
            runCurrent()

            assertEquals(listOf("open", "close", "frame written"), camera.calls)
            assertEquals(ExposureState.Cancelled, reported.last())
        }
}

/** A camera that remembers what it was asked to do, in order. */
private class RecordingCamera : CameraSession {
    val calls = mutableListOf<String>()

    override suspend fun openShutter() {
        calls += "open"
    }

    override suspend fun closeShutter() {
        calls += "close"
    }

    override suspend fun awaitFrameWritten() {
        calls += "frame written"
    }
}
