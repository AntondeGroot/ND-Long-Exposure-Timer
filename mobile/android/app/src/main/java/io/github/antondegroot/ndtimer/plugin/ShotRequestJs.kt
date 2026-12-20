package io.github.antondegroot.ndtimer.plugin

import com.getcapacitor.PluginCall
import io.github.antondegroot.ndtimer.camera.CameraSettings
import io.github.antondegroot.ndtimer.exposure.ShotRequest
import kotlin.time.Duration.Companion.milliseconds

/**
 * The [ShotRequest] that mobile/src/app/camera/nd-camera.ts sent, or null if it is incomplete.
 *
 * The times are read as Int: that is how small numbers arrive from JavaScript, and
 * PluginCall.getLong gives null for them.
 */
fun PluginCall.shotRequest(): ShotRequest? {
    val exposure = getInt("exposureMillis") ?: return null
    val delay = getInt("delayMillis") ?: return null
    return ShotRequest(exposure.milliseconds, delay.milliseconds, cameraSettings())
}

private fun PluginCall.cameraSettings(): CameraSettings? {
    val iso = getInt("iso") ?: return null
    val aperture = getDouble("aperture") ?: return null
    return CameraSettings(iso, aperture)
}
