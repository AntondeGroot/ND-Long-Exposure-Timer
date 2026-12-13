package io.github.antondegroot.ndtimer.service

import io.github.antondegroot.ndtimer.exposure.ExposureState
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * The state of the current shot, written by [ExposureService] and watched by the screen.
 *
 * It lives in the process rather than in the screen, so a screen that is closed and
 * opened again during a shot picks up where the shot is.
 */
object ExposureStatus {
    private val current = MutableStateFlow<ExposureState>(ExposureState.Idle)

    val state: StateFlow<ExposureState> = current.asStateFlow()

    internal fun publish(state: ExposureState) {
        current.value = state
    }
}
