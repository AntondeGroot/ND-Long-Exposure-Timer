package io.github.antondegroot.ndtimer.plugin

import com.getcapacitor.JSObject
import io.github.antondegroot.ndtimer.camera.MeteredExposure

/** A [MeteredExposure] in the shape of Exposure in mobile/src/app/exposure/exposure-maths.ts. */
fun MeteredExposure.toJs(): JSObject =
    JSObject()
        .put("iso", iso)
        .put("aperture", aperture)
        .put("shutterSeconds", shutterSeconds)
