package io.github.antondegroot.ndtimer.camera

import kotlinx.coroutines.delay

/**
 * A camera that only writes down what it was told, until the real one is built on
 * libgphoto2. It lets the service be tested through screen-off and Doze without a camera
 * on the cable.
 */
class FakeCameraSession(private val journal: CameraJournal) : CameraSession {
    override suspend fun apply(settings: CameraSettings) =
        journal.record("SET iso=${settings.iso} aperture=${settings.aperture}")

    override suspend fun openShutter() = journal.record("OPEN")

    override suspend fun closeShutter() = journal.record("CLOSE")

    override suspend fun awaitFrameWritten() {
        delay(FRAME_WRITE_MILLIS)
        journal.record("WRITTEN")
    }

    private companion object {
        // The settle time nd_timer/camera.py gives the camera after the shutter closes.
        const val FRAME_WRITE_MILLIS = 3_000L
    }
}
