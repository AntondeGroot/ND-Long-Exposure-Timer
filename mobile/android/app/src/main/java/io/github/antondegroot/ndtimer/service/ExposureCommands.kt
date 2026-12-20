package io.github.antondegroot.ndtimer.service

import android.content.Context
import android.content.Intent
import io.github.antondegroot.ndtimer.camera.CameraSettings
import io.github.antondegroot.ndtimer.exposure.ShotRequest
import kotlin.time.Duration.Companion.milliseconds

/** How the rest of the app asks [ExposureService] to start or call off a shot. */
object ExposureCommands {
    internal const val ACTION_SHOOT = "io.github.antondegroot.ndtimer.SHOOT"
    internal const val ACTION_CANCEL = "io.github.antondegroot.ndtimer.CANCEL"
    private const val EXTRA_EXPOSURE_MILLIS = "exposureMillis"
    private const val EXTRA_DELAY_MILLIS = "delayMillis"
    private const val EXTRA_ISO = "iso"
    private const val EXTRA_APERTURE = "aperture"

    fun shoot(context: Context, request: ShotRequest) {
        val intent =
            Intent(context, ExposureService::class.java)
                .setAction(ACTION_SHOOT)
                .putExtra(EXTRA_EXPOSURE_MILLIS, request.exposure.inWholeMilliseconds)
                .putExtra(EXTRA_DELAY_MILLIS, request.delay.inWholeMilliseconds)
        request.settings?.let { intent.putExtra(EXTRA_ISO, it.iso).putExtra(EXTRA_APERTURE, it.aperture) }
        context.startForegroundService(intent)
    }

    fun cancel(context: Context) {
        context.startService(cancelIntent(context))
    }

    internal fun cancelIntent(context: Context): Intent =
        Intent(context, ExposureService::class.java).setAction(ACTION_CANCEL)

    internal fun requestIn(intent: Intent) =
        ShotRequest(
            exposure = intent.getLongExtra(EXTRA_EXPOSURE_MILLIS, 0).milliseconds,
            delay = intent.getLongExtra(EXTRA_DELAY_MILLIS, 0).milliseconds,
            settings = settingsIn(intent),
        )

    private fun settingsIn(intent: Intent): CameraSettings? {
        if (!intent.hasExtra(EXTRA_ISO)) return null
        return CameraSettings(intent.getIntExtra(EXTRA_ISO, 0), intent.getDoubleExtra(EXTRA_APERTURE, 0.0))
    }
}
