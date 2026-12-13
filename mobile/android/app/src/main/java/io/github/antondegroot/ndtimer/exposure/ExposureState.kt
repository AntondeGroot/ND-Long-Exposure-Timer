package io.github.antondegroot.ndtimer.exposure

/** Where a shot is, as the screen and the notification show it. */
sealed interface ExposureState {
    data object Idle : ExposureState

    /** Asked to shoot; the shutter is not open yet. */
    data object Opening : ExposureState

    /** The shutter is open and closes at [closesAt], a [BootClock] reading. */
    data class Open(val closesAt: Long) : ExposureState

    data object WritingFrame : ExposureState

    data object Done : ExposureState

    data object Cancelled : ExposureState

    /** The shutter never opened, so nothing on the camera changed. */
    data class NotStarted(val reason: String) : ExposureState

    /**
     * The shutter opened but closing it failed. It may still be open, so the photographer
     * has to look at the camera. The app does not claim the shot ended.
     */
    data class ShutterStateUnknown(val reason: String) : ExposureState
}
