package io.github.antondegroot.ndtimer.service

import android.content.Context
import android.os.PowerManager
import kotlin.time.Duration
import kotlin.time.Duration.Companion.minutes

/**
 * Keeps the CPU running while the shutter is open, so the close is sent on time.
 *
 * Doze ignores the wake locks of ordinary apps. It keeps honouring them for an app that runs
 * a foreground service, which is why this lock is only taken inside [ExposureService].
 */
class ShutterWakeLock(context: Context) {
    private val lock =
        context.getSystemService(PowerManager::class.java)
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, TAG)

    /** Held for the shot plus a margin. The timeout is only a backstop if a release is ever missed. */
    fun holdFor(shot: Duration) = lock.acquire((shot + MARGIN).inWholeMilliseconds)

    fun release() {
        if (lock.isHeld) lock.release()
    }

    private companion object {
        const val TAG = "NDTimer:shutter"
        val MARGIN = 2.minutes
    }
}
