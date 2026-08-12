package com.altzine

import android.app.Activity
import android.net.Uri
import android.provider.OpenableColumns
import android.util.Log
import com.facebook.react.bridge.Arguments
import java.io.BufferedReader
import java.io.InputStreamReader
import java.util.zip.ZipInputStream

/**
 * Reads a picked document (plain text or EPUB) off the main thread and emits the
 * extracted text to JS via the `onBookUploaded` event.
 */
class DocumentReader(private val activity: Activity) {

  fun readAsync(uri: Uri) {
    Thread {
      try {
        val title = resolveFileName(uri) ?: DEFAULT_TITLE
        val content =
          if (title.lowercase().endsWith(".epub")) extractEpubText(uri) else readPlainText(uri)
        activity.runOnUiThread { emitBook(uri.toString(), title, content) }
      } catch (e: Exception) {
        Log.e(TAG, "Failed to read document", e)
      }
    }
      .start()
  }

  private fun emitBook(id: String, title: String, content: String) {
    val payload =
      Arguments.createMap().apply {
        putString("id", id)
        putString("title", title)
        putString("content", content)
      }
    ReactEventBridge.emit(activity, "onBookUploaded", payload)
  }

  private fun readPlainText(uri: Uri): String {
    val builder = StringBuilder()
    activity.contentResolver.openInputStream(uri)?.bufferedReader()?.use { reader ->
      reader.forEachLine { builder.append(it).append('\n') }
    }
    return builder.toString()
  }

  /** Very small EPUB text extractor: concatenates stripped (x)html entries. */
  private fun extractEpubText(uri: Uri): String {
    val builder = StringBuilder()
    activity.contentResolver.openInputStream(uri)?.use { stream ->
      val zip = ZipInputStream(stream)
      var entry = zip.nextEntry
      while (entry != null) {
        if (entry.name.endsWith(".html") || entry.name.endsWith(".xhtml")) {
          // Do not close this reader: it would close the shared ZipInputStream
          // and prevent reading subsequent entries.
          val reader = BufferedReader(InputStreamReader(zip))
          var line: String? = reader.readLine()
          while (line != null) {
            val clean = line.replace(TAG_REGEX, "").trim()
            if (clean.isNotEmpty()) {
              builder.append(clean).append("\n\n")
            }
            line = reader.readLine()
          }
        }
        entry = zip.nextEntry
      }
      zip.closeEntry()
    }
    return builder.toString()
  }

  private fun resolveFileName(uri: Uri): String? {
    if (uri.scheme == "content") {
      activity.contentResolver.query(uri, null, null, null, null)?.use { cursor ->
        if (cursor.moveToFirst()) {
          val index = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
          if (index != -1) {
            return cursor.getString(index)
          }
        }
      }
    }
    return uri.path?.substringAfterLast('/')
  }

  companion object {
    private const val TAG = "ALTZINE"
    private const val DEFAULT_TITLE = "New Book"
    private val TAG_REGEX = Regex("<[^>]*>")
  }
}
