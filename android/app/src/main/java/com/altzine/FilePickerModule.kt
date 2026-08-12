package com.altzine

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * JS-facing bridge for the document picker. The heavy lifting (launching the
 * intent, reading the file) lives in [MainActivity] / [DocumentReader]; this
 * module just delegates to the current activity.
 */
class FilePickerModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = NAME

  @ReactMethod
  fun pickFile() {
    (reactContext.currentActivity as? MainActivity)?.launchDocumentPicker()
  }

  companion object {
    const val NAME = "FilePickerModule"
  }
}
