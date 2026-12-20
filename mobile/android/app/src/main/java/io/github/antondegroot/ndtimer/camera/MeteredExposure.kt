package io.github.antondegroot.ndtimer.camera

/** What the camera's meter had chosen when SYNC was pressed. */
data class MeteredExposure(val iso: Int, val aperture: Double, val shutterSeconds: Double)

/** A dusk scene, read from no camera at all, until SYNC is built on libgphoto2. */
val FAKE_METERED_EXPOSURE = MeteredExposure(iso = 100, aperture = 11.0, shutterSeconds = 1.0 / 60)
