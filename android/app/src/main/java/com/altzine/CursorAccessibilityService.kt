package com.altzine

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.content.Context
import android.content.SharedPreferences
import android.graphics.Color
import android.graphics.Path
import android.graphics.PixelFormat
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.KeyEvent
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent

/**
 * Device-wide cursor driven by the hardware D-pad.
 *
 * - The floating accessibility button toggles the cursor overlay on/off.
 * - While the cursor is visible it filters the D-pad keys: directions steer the
 *   cursor (diagonals when two are held), and ENTER clicks. Holding ENTER while
 *   moving performs a drag/scroll from where ENTER went down to where it is
 *   released. Consumed keys never reach the underlying app.
 * - Clicks and drags are injected with [dispatchGesture].
 * - Appearance (style/colour/opacity) and speed (sensitivity) are read live from
 *   the SharedPreferences written by [CursorModule] from the RN settings screen.
 */
class CursorAccessibilityService : AccessibilityService() {

  private var windowManager: WindowManager? = null
  private var cursorView: CursorView? = null
  private var layoutParams: WindowManager.LayoutParams? = null

  private var prefs: SharedPreferences? = null
  private lateinit var prefsListener: SharedPreferences.OnSharedPreferenceChangeListener

  private var visible = false
  private var sizePx = 0
  private var screenW = 0
  private var screenH = 0

  private var posX = 0f
  private var posY = 0f
  private var speed = 12f

  private val heldDirections = HashSet<Int>()
  private var enterHeld = false
  private var dragged = false
  private var dragStartX = 0f
  private var dragStartY = 0f

  private val handler = Handler(Looper.getMainLooper())
  private var looping = false
  private val moveRunnable =
    object : Runnable {
      override fun run() {
        if (moveTick()) {
          handler.postDelayed(this, FRAME_MS)
        } else {
          looping = false
        }
      }
    }

  override fun onServiceConnected() {
    super.onServiceConnected()

    windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager

    prefs = getSharedPreferences(CursorModule.PREFS, Context.MODE_PRIVATE)
    prefsListener =
      SharedPreferences.OnSharedPreferenceChangeListener { _, _ -> applyConfig() }
    prefs?.registerOnSharedPreferenceChangeListener(prefsListener)
    sizePx = readSizePx()

    // Toggle the cursor with the floating accessibility button (API 26+).
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      accessibilityButtonController.registerAccessibilityButtonCallback(
        object : android.accessibilityservice.AccessibilityButtonController.AccessibilityButtonCallback() {
          override fun onClicked(controller: android.accessibilityservice.AccessibilityButtonController) {
            toggle()
          }
        },
      )
    }
  }

  override fun onKeyEvent(event: KeyEvent): Boolean {
    if (!visible) {
      return false
    }
    val code = event.keyCode
    return when {
      isDirection(code) -> {
        when (event.action) {
          KeyEvent.ACTION_DOWN -> {
            heldDirections.add(code)
            ensureLoop()
          }
          KeyEvent.ACTION_UP -> heldDirections.remove(code)
        }
        true
      }
      isEnter(code) -> {
        when (event.action) {
          KeyEvent.ACTION_DOWN -> if (event.repeatCount == 0) beginEnter()
          KeyEvent.ACTION_UP -> endEnter()
        }
        true
      }
      else -> false
    }
  }

  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    // Not used: the cursor is driven entirely by key events + the toggle button.
  }

  override fun onInterrupt() {
    // No-op.
  }

  override fun onUnbind(intent: android.content.Intent?): Boolean {
    hideCursor()
    prefs?.unregisterOnSharedPreferenceChangeListener(prefsListener)
    handler.removeCallbacks(moveRunnable)
    return super.onUnbind(intent)
  }

  // --- Toggle / overlay lifecycle -----------------------------------------

  private fun toggle() {
    if (visible) hideCursor() else showCursor()
  }

  private fun showCursor() {
    if (visible) {
      return
    }
    val wm = windowManager ?: return

    sizePx = readSizePx()
    val metrics = resources.displayMetrics
    screenW = metrics.widthPixels
    screenH = metrics.heightPixels
    posX = ((screenW - sizePx) / 2f).coerceAtLeast(0f)
    posY = ((screenH - sizePx) / 2f).coerceAtLeast(0f)

    val view = cursorView ?: CursorView(this).also { cursorView = it }

    val params =
      WindowManager.LayoutParams(
        sizePx,
        sizePx,
        WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
          WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
          WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
        PixelFormat.TRANSLUCENT,
      )
    params.gravity = Gravity.TOP or Gravity.START
    params.x = posX.toInt()
    params.y = posY.toInt()
    layoutParams = params

    applyConfig()
    wm.addView(view, params)
    visible = true
  }

  private fun hideCursor() {
    if (!visible) {
      return
    }
    heldDirections.clear()
    enterHeld = false
    cursorView?.let { windowManager?.removeView(it) }
    visible = false
  }

  private fun applyConfig() {
    val p = prefs ?: return
    val style = p.getString(KEY_STYLE, "cursor") ?: "cursor"
    val color = runCatching { Color.parseColor(p.getString(KEY_COLOR, "#00FF00")) }.getOrDefault(Color.GREEN)
    val opacity = p.getFloat(KEY_OPACITY, 1f).coerceIn(0.1f, 1f)
    val sensitivity = p.getFloat(KEY_SENSITIVITY, 0.5f).coerceIn(0.1f, 1f)
    val infillStr = p.getString(KEY_INFILL, "none") ?: "none"
    val infill: Int? =
      if (infillStr.equals("none", ignoreCase = true)) null
      else runCatching { Color.parseColor(infillStr) }.getOrNull()

    speed = MIN_SPEED + sensitivity * (MAX_SPEED - MIN_SPEED)

    val newSize = readSizePx()
    if (newSize != sizePx) {
      sizePx = newSize
      if (visible) resizeOverlay()
    }

    cursorView?.apply {
      configure(style, color, infill)
      alpha = opacity
    }
  }

  /** Cursor edge length in px derived from the 0.1–1 size preference. */
  private fun readSizePx(): Int {
    val size = (prefs?.getFloat(KEY_SIZE, 0.5f) ?: 0.5f).coerceIn(0.1f, 1f)
    val dp = MIN_SIZE_DP + size * (MAX_SIZE_DP - MIN_SIZE_DP)
    return (dp * resources.displayMetrics.density).toInt()
  }

  /** Resizes the live overlay to [sizePx], keeping it on-screen. */
  private fun resizeOverlay() {
    val wm = windowManager ?: return
    val view = cursorView ?: return
    val params = layoutParams ?: return
    params.width = sizePx
    params.height = sizePx
    posX = posX.coerceIn(0f, (screenW - sizePx).toFloat())
    posY = posY.coerceIn(0f, (screenH - sizePx).toFloat())
    params.x = posX.toInt()
    params.y = posY.toInt()
    wm.updateViewLayout(view, params)
  }

  // --- Movement ------------------------------------------------------------

  private fun ensureLoop() {
    if (!looping) {
      looping = true
      handler.post(moveRunnable)
    }
  }

  /** Advances the cursor one frame. Returns false when there is nothing to do. */
  private fun moveTick(): Boolean {
    if (heldDirections.isEmpty()) {
      return false
    }
    var dx = 0
    var dy = 0
    if (heldDirections.contains(KeyEvent.KEYCODE_DPAD_LEFT)) dx -= 1
    if (heldDirections.contains(KeyEvent.KEYCODE_DPAD_RIGHT)) dx += 1
    if (heldDirections.contains(KeyEvent.KEYCODE_DPAD_UP)) dy -= 1
    if (heldDirections.contains(KeyEvent.KEYCODE_DPAD_DOWN)) dy += 1
    if (dx == 0 && dy == 0) {
      return false
    }

    var stepX = dx * speed
    var stepY = dy * speed
    if (dx != 0 && dy != 0) {
      // Keep diagonal speed equal to cardinal speed (45° = component * 1/√2).
      stepX *= DIAGONAL
      stepY *= DIAGONAL
    }

    posX = (posX + stepX).coerceIn(0f, (screenW - sizePx).toFloat())
    posY = (posY + stepY).coerceIn(0f, (screenH - sizePx).toFloat())
    updatePosition()

    if (enterHeld) {
      dragged = true
    }
    return true
  }

  private fun updatePosition() {
    val wm = windowManager ?: return
    val view = cursorView ?: return
    val params = layoutParams ?: return
    params.x = posX.toInt()
    params.y = posY.toInt()
    wm.updateViewLayout(view, params)
  }

  // --- Click / drag --------------------------------------------------------

  private fun beginEnter() {
    enterHeld = true
    dragged = false
    dragStartX = clickX()
    dragStartY = clickY()
  }

  private fun endEnter() {
    if (!enterHeld) {
      return
    }
    enterHeld = false
    val endX = clickX()
    val endY = clickY()
    if (dragged) {
      dispatchDrag(dragStartX, dragStartY, endX, endY)
    } else {
      dispatchTap(endX, endY)
    }
    dragged = false
  }

  private fun clickX(): Float = posX + sizePx / 2f

  private fun clickY(): Float = posY + sizePx / 2f

  private fun dispatchTap(x: Float, y: Float) {
    val path = Path()
    path.moveTo(x, y)
    path.lineTo(x + 1f, y + 1f)
    val stroke = GestureDescription.StrokeDescription(path, 0L, TAP_MS)
    dispatchGesture(GestureDescription.Builder().addStroke(stroke).build(), null, null)
  }

  private fun dispatchDrag(sx: Float, sy: Float, ex: Float, ey: Float) {
    val path = Path()
    path.moveTo(sx, sy)
    path.lineTo(ex, ey)
    val distance = Math.hypot((ex - sx).toDouble(), (ey - sy).toDouble()).toFloat()
    val duration = (200L + distance * 0.5f).toLong().coerceAtMost(900L)
    val stroke = GestureDescription.StrokeDescription(path, 0L, duration)
    dispatchGesture(GestureDescription.Builder().addStroke(stroke).build(), null, null)
  }

  private fun isDirection(code: Int): Boolean =
    code == KeyEvent.KEYCODE_DPAD_UP ||
      code == KeyEvent.KEYCODE_DPAD_DOWN ||
      code == KeyEvent.KEYCODE_DPAD_LEFT ||
      code == KeyEvent.KEYCODE_DPAD_RIGHT

  private fun isEnter(code: Int): Boolean =
    code == KeyEvent.KEYCODE_DPAD_CENTER ||
      code == KeyEvent.KEYCODE_ENTER ||
      code == KeyEvent.KEYCODE_NUMPAD_ENTER

  companion object {
    private const val MIN_SIZE_DP = 32f
    private const val MAX_SIZE_DP = 96f
    private const val FRAME_MS = 16L
    private const val TAP_MS = 60L
    private const val MIN_SPEED = 4f
    private const val MAX_SPEED = 24f
    private const val DIAGONAL = 0.70710677f

    private const val KEY_STYLE = "style"
    private const val KEY_COLOR = "color"
    private const val KEY_OPACITY = "opacity"
    private const val KEY_SENSITIVITY = "sensitivity"
    private const val KEY_SIZE = "size"
    private const val KEY_INFILL = "infill"
  }
}
