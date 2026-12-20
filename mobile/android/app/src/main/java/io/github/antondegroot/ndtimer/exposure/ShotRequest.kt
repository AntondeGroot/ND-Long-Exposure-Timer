package io.github.antondegroot.ndtimer.exposure

import io.github.antondegroot.ndtimer.camera.CameraSettings
import kotlin.time.Duration

/**
 * What SHOOT asks for. The [delay] lets the tripod go still before the shutter opens.
 *
 * [settings] are only there in NO FILTERS. With filters on, the photographer dials the ISO
 * and aperture in, and the camera's own are left alone.
 */
data class ShotRequest(val exposure: Duration, val delay: Duration, val settings: CameraSettings?)
