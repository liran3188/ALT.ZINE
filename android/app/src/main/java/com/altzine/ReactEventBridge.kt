package com.altzine

import android.content.Context
import android.util.Log
import com.facebook.react.ReactApplication
import com.facebook.react.modules.core.DeviceEventManagerModule

/**
 * Thin helper for pushing events onto the JS `DeviceEventEmitter`. Resolves the
 * current React context lazily and fails quietly if the bridge is not ready, so
 * callers never have to guard against a null context.
 */
object ReactEventBridge {
  private const val TAG = "ALTZINE"

  fun emit(context: Context, eventName: String, data: Any?) {
    try {
      val reactContext =
        (context.applicationContext as ReactApplication).reactHost?.currentReactContext ?: return
      reactContext
        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
        .emit(eventName, data)
    } catch (e: Exception) {
      Log.e(TAG, "Failed to emit event '$eventName'", e)
    }
  }
}
