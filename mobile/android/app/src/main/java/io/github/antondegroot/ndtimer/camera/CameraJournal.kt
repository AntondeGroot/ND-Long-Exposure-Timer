package io.github.antondegroot.ndtimer.camera

import android.util.Log
import io.github.antondegroot.ndtimer.exposure.BootClock
import java.io.File

/**
 * A line per shutter event with its [BootClock] time, kept in a file that adb can read.
 *
 * android/scripts/doze-bulb-test.sh reads it after a shot taken with the screen off and the
 * phone forced into Doze. The gap between OPEN and CLOSE shows whether the shot held for
 * the time asked.
 */
class CameraJournal(private val file: File, private val clock: BootClock) {
    fun record(event: String) {
        val line = "${clock.millis()} $event"
        file.appendText("$line\n")
        Log.i(LOG_TAG, line)
    }

    private companion object {
        const val LOG_TAG = "NDTimerCamera"
    }
}
