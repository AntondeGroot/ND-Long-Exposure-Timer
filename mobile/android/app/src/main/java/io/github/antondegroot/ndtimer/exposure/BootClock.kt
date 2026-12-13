package io.github.antondegroot.ndtimer.exposure

/**
 * Milliseconds since the phone booted, counting time spent asleep.
 *
 * A coroutine's delay runs on a clock that stops in deep sleep. If the phone slept
 * through part of a shot, the delay alone would hold the shutter open too long. So the
 * exposure always measures against this clock instead.
 */
fun interface BootClock {
    fun millis(): Long
}
