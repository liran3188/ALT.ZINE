package com.altzine

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffColorFilter
import android.graphics.Rect
import android.graphics.RectF
import android.view.View

/**
 * The visual for the device-wide cursor. Each style is a monochrome (black +
 * transparent) PNG resolved by convention: style id "heart" maps to the
 * `R.drawable.cursor_heart` drawable. Its opaque pixels are recoloured to the
 * chosen colour with a SRC_IN filter, so it follows the colour setting. Pixel
 * art is drawn with bitmap filtering OFF to stay crisp when scaled.
 *
 * An optional `cursor_<id>_fill` drawable (an interior mask) is drawn tinted
 * with the infill colour UNDERNEATH the outline, filling the hollow interior.
 * Both share the outline's opaque bounds + destination rect so they align.
 *
 * To make every style the same visible size despite differing transparent
 * padding, the opaque bounding box of each PNG is measured once (cached) and
 * scaled so its larger side fills the view, centred. If no matching drawable
 * exists, a filled dot is drawn so the cursor is never blank.
 */
class CursorView(context: Context) : View(context) {

  private var styleId: String = "cursor"
  private var tint: Int = Color.GREEN
  private var infill: Int? = null

  private val bitmapPaint = Paint().apply { isFilterBitmap = false }
  private val fillPaint = Paint().apply { isFilterBitmap = false }
  private val fallbackPaint = Paint(Paint.ANTI_ALIAS_FLAG)
  private val dstRect = RectF()
  private val bitmapCache = HashMap<String, Bitmap?>()
  private val boundsCache = HashMap<String, Rect>()

  fun configure(style: String, color: Int, infillColor: Int?) {
    styleId = style
    tint = color
    infill = infillColor
    // The PNGs are black + transparent, so SRC_IN recolours their opaque pixels
    // to the chosen tint while preserving transparency.
    bitmapPaint.colorFilter = PorterDuffColorFilter(color, PorterDuff.Mode.SRC_IN)
    if (infillColor != null) {
      fillPaint.colorFilter = PorterDuffColorFilter(infillColor, PorterDuff.Mode.SRC_IN)
    }
    invalidate()
  }

  /** Resolves and caches a `cursor_<suffix>` drawable, or null if there isn't one. */
  private fun bitmapFor(name: String): Bitmap? =
    bitmapCache.getOrPut(name) {
      val resId = resources.getIdentifier("cursor_$name", "drawable", context.packageName)
      if (resId == 0) {
        null
      } else {
        runCatching { BitmapFactory.decodeResource(resources, resId) }.getOrNull()
      }
    }

  /** Opaque bounding box of the bitmap, measured once and cached per style. */
  private fun boundsFor(id: String, bmp: Bitmap): Rect =
    boundsCache.getOrPut(id) {
      val w = bmp.width
      val h = bmp.height
      val pixels = IntArray(w * h)
      bmp.getPixels(pixels, 0, w, 0, 0, w, h)
      var minX = w
      var minY = h
      var maxX = -1
      var maxY = -1
      for (y in 0 until h) {
        val row = y * w
        for (x in 0 until w) {
          val alpha = (pixels[row + x] ushr 24) and 0xFF
          if (alpha > 16) {
            if (x < minX) minX = x
            if (x > maxX) maxX = x
            if (y < minY) minY = y
            if (y > maxY) maxY = y
          }
        }
      }
      if (maxX < minX) Rect(0, 0, w, h) else Rect(minX, minY, maxX + 1, maxY + 1)
    }

  override fun onDraw(canvas: Canvas) {
    val bmp = bitmapFor(styleId)
    if (bmp != null) {
      val src = boundsFor(styleId, bmp)
      // Fit the opaque content's larger side to the (square) view, centred.
      val scale = minOf(width.toFloat() / src.width(), height.toFloat() / src.height())
      val dw = src.width() * scale
      val dh = src.height() * scale
      val left = (width - dw) / 2f
      val top = (height - dh) / 2f
      dstRect.set(left, top, left + dw, top + dh)
      // Infill first (same crop + rect so it aligns), then the outline on top.
      val infillColor = infill
      if (infillColor != null) {
        bitmapFor("${styleId}_fill")?.let { canvas.drawBitmap(it, src, dstRect, fillPaint) }
      }
      canvas.drawBitmap(bmp, src, dstRect, bitmapPaint)
      return
    }
    // Fallback: a filled dot so the cursor is never invisible.
    fallbackPaint.style = Paint.Style.FILL
    fallbackPaint.color = tint
    val r = minOf(width, height).toFloat()
    canvas.drawCircle(width / 2f, height / 2f, r * 0.35f, fallbackPaint)
  }
}
