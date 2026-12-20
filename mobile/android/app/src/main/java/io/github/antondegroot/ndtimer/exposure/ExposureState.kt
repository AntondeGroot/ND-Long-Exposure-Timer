package io.github.antondegroot.ndtimer.exposure

/** Where a shot is, as the screen and the notification show it. */
sealed interface ExposureState {
    data object Idle : ExposureState

    /** Waiting for the tripod to go still; the shutter opens at [opensAt], a [BootClock] reading. */
    data class Delaying(val opensAt: Long) : ExposureState

    /** The camera is being told to open the shutter. */
    data object Opening : ExposureState

    /** The shutter is open. Both times are [BootClock] readings. */
    data class Open(val openedAt: Long, val closesAt: Long) : ExposureState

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
