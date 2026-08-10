package com.altzine

import android.app.Activity
import android.content.Intent
import android.view.KeyEvent
import android.widget.EditText
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  override fun getMainComponentName(): String = "AltZine"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
    DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  /**
   * Forwards every hardware key-down to JS as an `onKeyDown` event and consumes
   * BACK so navigation is driven entirely from the JS command dispatcher.
   *
   * The D-pad and select keys are also consumed here (unless a text field is
   * focused) so Android's built-in focus engine doesn't ALSO move focus between
   * views or fire a view's onClick. Without this, the on-screen selection driven
   * by JS could desync from the platform's focus, highlighting the wrong row.
   */
  override fun dispatchKeyEvent(event: KeyEvent): Boolean {
    if (event.action == KeyEvent.ACTION_DOWN) {
      ReactEventBridge.emit(this, "onKeyDown", KeyEvent.keyCodeToString(event.keyCode))
    }
    if (event.keyCode == KeyEvent.KEYCODE_BACK) {
      return true
    }
    if (isNavigationKey(event.keyCode) && currentFocus !is EditText) {
      return true
    }
    return super.dispatchKeyEvent(event)
  }

  private fun isNavigationKey(keyCode: Int): Boolean =
    when (keyCode) {
      KeyEvent.KEYCODE_DPAD_UP,
      KeyEvent.KEYCODE_DPAD_DOWN,
      KeyEvent.KEYCODE_DPAD_LEFT,
      KeyEvent.KEYCODE_DPAD_RIGHT,
      KeyEvent.KEYCODE_DPAD_CENTER,
      KeyEvent.KEYCODE_ENTER,
      KeyEvent.KEYCODE_NUMPAD_ENTER -> true
      else -> false
    }


  /** Invoked from [FilePickerModule.pickFile]. */
  fun launchDocumentPicker() {
    val intent =
      Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
        addCategory(Intent.CATEGORY_OPENABLE)
        type = "*/*"
        putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("text/plain", "application/epub+zip"))
      }
    startActivityForResult(intent, PICK_DOCUMENT_REQUEST)
  }

  override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
    super.onActivityResult(requestCode, resultCode, data)
    if (requestCode == PICK_DOCUMENT_REQUEST && resultCode == Activity.RESULT_OK) {
      data?.data?.let { uri -> DocumentReader(this).readAsync(uri) }
    }
  }

  companion object {
    private const val PICK_DOCUMENT_REQUEST = 1001
  }
}
