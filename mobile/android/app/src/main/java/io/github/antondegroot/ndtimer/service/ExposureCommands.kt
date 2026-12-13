package io.github.antondegroot.ndtimer.service

import android.content.Context
import android.content.Intent
import kotlin.time.Duration

/** How the rest of the app asks [ExposureService] to start or call off a shot. */
object ExposureCommands {
    internal const val ACTION_SHOOT = "io.github.antondegroot.ndtimer.SHOOT"
    internal const val ACTION_CANCEL = "io.github.antondegroot.ndtimer.CANCEL"
    internal const val EXTRA_MILLIS = "millis"

    fun shoot(context: Context, duration: Duration) {
        val intent =
            Intent(context, ExposureService::class.java)
                .setAction(ACTION_SHOOT)
                .putExtra(EXTRA_MILLIS, duration.inWholeMilliseconds)
        context.startForegroundService(intent)
    }

    fun cancel(context: Context) {
        context.startService(cancelIntent(context))
    }

    internal fun cancelIntent(context: Context): Intent =
        Intent(context, ExposureService::class.java).setAction(ACTION_CANCEL)
}
