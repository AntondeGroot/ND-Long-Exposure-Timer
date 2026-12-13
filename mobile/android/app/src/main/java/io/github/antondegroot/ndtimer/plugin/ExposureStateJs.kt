package io.github.antondegroot.ndtimer.plugin

import com.getcapacitor.JSObject
import io.github.antondegroot.ndtimer.exposure.BootClock
import io.github.antondegroot.ndtimer.exposure.ExposureState

/**
 * An [ExposureState] in the shape mobile/src/app/camera/nd-camera.ts expects.
 *
 * The close time leaves the phone as wall-clock time. JavaScript has no boot clock, and
 * the WebView only has to draw a countdown, not time the shot.
 */
fun ExposureState.toJs(clock: BootClock, wallClockMillis: Long): JSObject {
    val js = JSObject().put("kind", kind())
    when (this) {
        is ExposureState.Open -> js.put("closesAtEpochMillis", wallClockMillis + (closesAt - clock.millis()))
        is ExposureState.NotStarted -> js.put("reason", reason)
        is ExposureState.ShutterStateUnknown -> js.put("reason", reason)
        else -> Unit
    }
    return js
}

private fun ExposureState.kind(): String =
    when (this) {
        ExposureState.Idle -> "idle"
        ExposureState.Opening -> "opening"
        is ExposureState.Open -> "open"
        ExposureState.WritingFrame -> "writingFrame"
        ExposureState.Done -> "done"
        ExposureState.Cancelled -> "cancelled"
        is ExposureState.NotStarted -> "notStarted"
        is ExposureState.ShutterStateUnknown -> "shutterStateUnknown"
    }
