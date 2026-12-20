package io.github.antondegroot.ndtimer.plugin

import android.os.SystemClock
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import io.github.antondegroot.ndtimer.camera.FAKE_METERED_EXPOSURE
import io.github.antondegroot.ndtimer.exposure.BootClock
import io.github.antondegroot.ndtimer.exposure.ExposureState
import io.github.antondegroot.ndtimer.service.ExposureCommands
import io.github.antondegroot.ndtimer.service.ExposureStatus
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

/**
 * What the Angular app can ask of the camera. It only passes requests on: the shot itself
 * runs in ExposureService, which keeps going when the WebView is paused.
 */
@CapacitorPlugin(name = "NdCamera")
class NdCameraPlugin : Plugin() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private val clock = BootClock(SystemClock::elapsedRealtime)

    override fun load() {
        scope.launch {
            ExposureStatus.state.collect { notifyListeners(STATE_EVENT, toJs(it)) }
        }
    }

    @PluginMethod
    fun readExposure(call: PluginCall) = call.resolve(FAKE_METERED_EXPOSURE.toJs())

    @PluginMethod
    fun shoot(call: PluginCall) {
        val request = call.shotRequest() ?: return call.reject("exposureMillis and delayMillis are required")
        ExposureCommands.shoot(context, request)
        call.resolve()
    }

    @PluginMethod
    fun cancel(call: PluginCall) {
        ExposureCommands.cancel(context)
        call.resolve()
    }

    @PluginMethod
    fun dismiss(call: PluginCall) {
        ExposureStatus.dismiss()
        call.resolve()
    }

    @PluginMethod
    fun getState(call: PluginCall) = call.resolve(toJs(ExposureStatus.state.value))

    override fun handleOnDestroy() = scope.cancel()

    private fun toJs(state: ExposureState) = state.toJs(clock, System.currentTimeMillis())

    private companion object {
        const val STATE_EVENT = "exposureState"
    }
}
