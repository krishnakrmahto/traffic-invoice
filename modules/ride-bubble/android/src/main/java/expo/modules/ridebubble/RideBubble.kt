package expo.modules.ridebubble

import android.content.Context
import android.graphics.PixelFormat
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.util.Log
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.view.accessibility.AccessibilityManager
import android.widget.LinearLayout

/** Puts the bubble over other apps. Everything here runs on the main thread. */
internal class RideBubble(
  private val context: Context,
  private val onOpen: () -> Unit,
  private val onPauseChange: (paused: Boolean) -> Unit
) {
  private val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
  private val preferences = context.getSharedPreferences("ride-bubble", Context.MODE_PRIVATE)
  private val handler = Handler(Looper.getMainLooper())
  private val markStale = Runnable { onStale() }
  private val autoClose = Runnable { closePanel() }

  /** The window: the pill, and the buttons under it once it is tapped. */
  private var view: LinearLayout? = null
  private var pill: BubbleView? = null
  private var panel: BubblePanel? = null

  /** Where the pill was before the panel opened. Missing while it is closed. */
  private var closedX: Int? = null
  private var content: BubbleContent? = null
  private var dragFromX = 0
  private var dragFromY = 0

  /** The bubble is only for when the app itself is out of sight. */
  var appInFront = false
    set(value) {
      field = value
      if (value) {
        appClosed = false
        hide()
      }
    }

  /** Set when the app was swiped away, which can also end the ride's updates without a word. */
  private var appClosed = false

  private val position = WindowManager.LayoutParams(
    WindowManager.LayoutParams.WRAP_CONTENT,
    WindowManager.LayoutParams.WRAP_CONTENT,
    windowType(),
    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
    PixelFormat.TRANSLUCENT
  ).apply {
    @Suppress("RtlHardcoded")
    gravity = Gravity.TOP or Gravity.LEFT
    val screen = context.resources.displayMetrics
    x = preferences.getInt("x", (8 * screen.density).toInt())
    y = preferences.getInt("y", (screen.heightPixels * 0.35f).toInt())
  }

  fun update(next: BubbleContent) {
    if (appInFront) {
      return
    }
    if (!Settings.canDrawOverlays(context)) {
      hide()
      return
    }
    content = next
    if (view == null && !attach()) {
      return
    }
    pill?.show(next, stale = false)
    panel?.show(next)
    handler.removeCallbacks(markStale)
    if (next.staleDetail != null) {
      handler.postDelayed(markStale, STALE_AFTER_MS)
    }
  }

  fun hide() {
    handler.removeCallbacks(markStale)
    closePanel()
    view?.let { windowManager.removeView(it) }
    view = null
    pill = null
    panel = null
    content = null
  }

  /** If the ride is still tracked, its next update brings the bubble back. */
  fun onAppClosed() {
    appClosed = true
    hide()
  }

  private fun attach(): Boolean {
    val bubble = BubbleView(context, ::startDrag, ::drag, ::savePosition)
    bubble.setOnClickListener { if (closedX == null) openPanel() else closePanel() }
    val buttons = BubblePanel(context, ::togglePause, ::open)
    buttons.visibility = View.GONE
    val window = LinearLayout(context).apply {
      orientation = LinearLayout.VERTICAL
      addView(bubble, WRAP, WRAP)
      addView(buttons, WRAP, WRAP)
    }
    return try {
      windowManager.addView(window, position)
      view = window
      pill = bubble
      panel = buttons
      true
    } catch (error: WindowManager.BadTokenException) {
      // The permission can be taken away between the check and here.
      Log.w("RideBubble", "Could not show the bubble", error)
      false
    }
  }

  private fun onStale() {
    val last = content ?: return
    if (appClosed) hide() else pill?.show(last, stale = true)
  }

  /** Opens towards the middle of the screen, so the pill itself stays under the finger. */
  @Suppress("RtlHardcoded")
  private fun openPanel() {
    val window = view ?: return
    val bubble = pill ?: return
    keepOnScreen(position.x, position.y)
    closedX = position.x
    panel?.visibility = View.VISIBLE
    val onRight = position.x + bubble.width / 2 > context.resources.displayMetrics.widthPixels / 2
    window.gravity = if (onRight) Gravity.RIGHT else Gravity.LEFT
    if (onRight) {
      window.measure(View.MeasureSpec.UNSPECIFIED, View.MeasureSpec.UNSPECIFIED)
      position.x = maxOf(0, position.x + bubble.width - window.measuredWidth)
    }
    windowManager.updateViewLayout(window, position)
    handler.postDelayed(autoClose, panelTimeout())
  }

  private fun closePanel() {
    handler.removeCallbacks(autoClose)
    position.x = closedX ?: return
    closedX = null
    panel?.visibility = View.GONE
    view?.let { windowManager.updateViewLayout(it, position) }
  }

  /** Longer for people who have asked Android for more time to act. */
  private fun panelTimeout(): Long {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
      return PANEL_OPEN_MS.toLong()
    }
    val accessibility = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as AccessibilityManager
    return accessibility
      .getRecommendedTimeoutMillis(PANEL_OPEN_MS, AccessibilityManager.FLAG_CONTENT_CONTROLS)
      .toLong()
  }

  private fun togglePause() {
    closePanel()
    content?.let { onPauseChange(!it.paused) }
  }

  private fun open() {
    closePanel()
    context.packageManager.getLaunchIntentForPackage(context.packageName)?.let {
      context.startActivity(it)
    }
    onOpen()
  }

  private fun startDrag() {
    closePanel()
    keepOnScreen(position.x, position.y)
    dragFromX = position.x
    dragFromY = position.y
  }

  private fun drag(dx: Int, dy: Int) {
    keepOnScreen(dragFromX + dx, dragFromY + dy)
    view?.let { windowManager.updateViewLayout(it, position) }
  }

  private fun keepOnScreen(x: Int, y: Int) {
    val bubble = pill ?: return
    val screen = context.resources.displayMetrics
    position.x = x.coerceIn(0, maxOf(0, screen.widthPixels - bubble.width))
    position.y = y.coerceIn(0, maxOf(0, screen.heightPixels - bubble.height))
  }

  private fun savePosition() {
    preferences.edit().putInt("x", position.x).putInt("y", position.y).apply()
  }

  companion object {
    /** Updates come every few seconds, so a minute without one means GPS has gone quiet. */
    const val STALE_AFTER_MS = 60_000L
    const val PANEL_OPEN_MS = 5_000
    private const val WRAP = LinearLayout.LayoutParams.WRAP_CONTENT

    @Suppress("DEPRECATION")
    private fun windowType() =
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
      } else {
        WindowManager.LayoutParams.TYPE_PHONE
      }
  }
}
