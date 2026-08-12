package com.altzine

import android.content.Context
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * JS-facing bridge for the device-wide cursor. It writes the current cursor
 * preferences into SharedPreferences; the running [CursorAccessibilityService]
 * observes that file and updates the overlay live. The service itself is enabled
 * by the user from the system Accessibility settings and toggled with the
 * accessibility button, so there is no start/stop method here.
 */
class CursorModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = NAME

  @ReactMethod
  fun setConfig(style: String, color: String, opacity: Double, sensitivity: Double, size: Double, infill: String) {
    reactContext
      .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      .edit()
      .putString("style", style)
      .putString("color", color)
      .putFloat("opacity", opacity.toFloat())
      .putFloat("sensitivity", sensitivity.toFloat())
      .putFloat("size", size.toFloat())
      .putString("infill", infill)
      .apply()
  }

  companion object {
    const val NAME = "CursorModule"
    const val PREFS = "altzine_cursor"
  }
}
