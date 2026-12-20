package io.github.antondegroot.ndtimer.camera

/**
 * One open connection to the camera, held for the whole of a shot.
 *
 * The rule from nd_timer/camera.py holds here too: the session that opens the shutter has
 * to be the one that closes it. A camera whose session is torn down mid-bulb is left
 * unreachable with its shutter open. That is why an exposure owns its session from the
 * moment the shutter opens until the frame is written, and nothing else may close it.
 */
interface CameraSession {
    suspend fun apply(settings: CameraSettings)

    suspend fun openShutter()

    suspend fun closeShutter()

    /** Waits while the camera writes the frame to its card. */
    suspend fun awaitFrameWritten()
}

/** The camera could not be reached or did not do what was asked. */
class CameraException(message: String) : Exception(message)
