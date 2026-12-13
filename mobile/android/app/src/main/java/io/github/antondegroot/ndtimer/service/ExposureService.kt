package io.github.antondegroot.ndtimer.service

import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.IBinder
import android.os.SystemClock
import androidx.core.app.ServiceCompat
import io.github.antondegroot.ndtimer.camera.CameraJournal
import io.github.antondegroot.ndtimer.camera.FakeCameraSession
import io.github.antondegroot.ndtimer.exposure.BootClock
import io.github.antondegroot.ndtimer.exposure.BulbExposure
import io.github.antondegroot.ndtimer.exposure.ExposureState
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import java.io.File
import kotlin.time.Duration
import kotlin.time.Duration.Companion.milliseconds

/**
 * Owns the camera session for the whole of a shot.
 *
 * The screen can go off, the app can be swiped away and the phone can go into Doze while
 * the shutter is open. None of that may end the session, so the session belongs to this
 * foreground service and not to the screen. The service holds a wake lock until the frame
 * is written.
 */
class ExposureService : Service() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private val clock = BootClock(SystemClock::elapsedRealtime)
    private lateinit var wakeLock: ShutterWakeLock
    private lateinit var notification: ExposureNotification
    private var shot: Job? = null

    override fun onCreate() {
        super.onCreate()
        wakeLock = ShutterWakeLock(this)
        notification = ExposureNotification(this, clock)
        notification.createChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ExposureCommands.ACTION_SHOOT -> shoot(intent.getLongExtra(ExposureCommands.EXTRA_MILLIS, 0).milliseconds)
            ExposureCommands.ACTION_CANCEL -> shot?.cancel()
        }
        return START_NOT_STICKY
    }

    /** A second SHOOT during a shot is ignored, but Android still wants the foreground call. */
    private fun shoot(duration: Duration) {
        val alreadyShooting = shot?.isActive == true
        if (!alreadyShooting) ExposureStatus.publish(ExposureState.Opening)
        goForeground()
        if (alreadyShooting) return
        wakeLock.holdFor(duration)
        val exposure = BulbExposure(cameraSession(), clock, ::publish)
        shot = scope.launch { exposure.run(duration) }.also { it.invokeOnCompletion { finish() } }
    }

    private fun goForeground() {
        ServiceCompat.startForeground(
            this,
            ExposureNotification.ID,
            notification.build(ExposureStatus.state.value),
            ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE,
        )
    }

    private fun cameraSession() = FakeCameraSession(CameraJournal(File(filesDir, JOURNAL_FILE), clock))

    private fun publish(state: ExposureState) {
        ExposureStatus.publish(state)
        getSystemService(NotificationManager::class.java).notify(ExposureNotification.ID, notification.build(state))
    }

    /** Leaves the last notification up, so a shot that ended with the screen off still says how. */
    private fun finish() {
        wakeLock.release()
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_DETACH)
        publish(ExposureStatus.state.value)
        stopSelf()
    }

    override fun onDestroy() {
        scope.cancel()
        wakeLock.release()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private companion object {
        // Read by android/scripts/doze-bulb-test.sh.
        const val JOURNAL_FILE = "camera-journal.txt"
    }
}
