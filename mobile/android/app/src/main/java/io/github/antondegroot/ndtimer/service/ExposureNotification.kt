package io.github.antondegroot.ndtimer.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import io.github.antondegroot.ndtimer.R
import io.github.antondegroot.ndtimer.exposure.BootClock
import io.github.antondegroot.ndtimer.exposure.ExposureState

/**
 * The notification a shot keeps up while it runs, counting down to the close. It is also
 * what Android requires before it lets the service keep the shot alive.
 */
class ExposureNotification(private val context: Context, private val clock: BootClock) {
    fun createChannel() {
        val channel =
            NotificationChannel(
                CHANNEL_ID,
                context.getString(R.string.notification_channel),
                NotificationManager.IMPORTANCE_LOW,
            )
        context.getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
    }

    fun build(state: ExposureState): Notification {
        val builder =
            Notification.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_shutter)
                .setContentTitle(context.getString(titleOf(state)))
                .setOngoing(state.isRunning())
                .setCategory(Notification.CATEGORY_PROGRESS)
        if (state is ExposureState.Delaying) countDownTo(builder, state.opensAt)
        if (state is ExposureState.Open) countDownTo(builder, state.closesAt)
        if (state.isRunning()) builder.addAction(cancelAction())
        return builder.build()
    }

    private fun countDownTo(builder: Notification.Builder, moment: Long) {
        val remaining = moment - clock.millis()
        builder
            .setWhen(System.currentTimeMillis() + remaining)
            .setUsesChronometer(true)
            .setChronometerCountDown(true)
    }

    private fun cancelAction(): Notification.Action {
        val cancel =
            PendingIntent.getService(
                context,
                0,
                ExposureCommands.cancelIntent(context),
                PendingIntent.FLAG_IMMUTABLE,
            )
        return Notification.Action.Builder(null, context.getString(R.string.cancel), cancel).build()
    }

    private fun titleOf(state: ExposureState): Int =
        when (state) {
            ExposureState.Idle, ExposureState.Opening -> R.string.state_opening
            is ExposureState.Delaying -> R.string.state_delaying
            is ExposureState.Open -> R.string.state_open
            ExposureState.WritingFrame -> R.string.state_writing
            ExposureState.Done -> R.string.state_done
            ExposureState.Cancelled -> R.string.state_cancelled
            is ExposureState.NotStarted -> R.string.state_not_started
            is ExposureState.ShutterStateUnknown -> R.string.state_unknown
        }

    companion object {
        const val ID = 1
        private const val CHANNEL_ID = "exposure"
    }
}

fun ExposureState.isRunning(): Boolean =
    when (this) {
        is ExposureState.Delaying, ExposureState.Opening, is ExposureState.Open, ExposureState.WritingFrame -> true
        else -> false
    }
