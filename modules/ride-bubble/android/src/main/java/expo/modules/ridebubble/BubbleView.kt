package expo.modules.ridebubble

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import android.widget.LinearLayout
import android.widget.TextView
import kotlin.math.hypot

/** The pill itself. A short touch is a tap, anything further is a drag. */
@SuppressLint("ViewConstructor")
internal class BubbleView(
  context: Context,
  private val onDragStart: () -> Unit,
  private val onDrag: (dx: Int, dy: Int) -> Unit,
  private val onDragEnd: () -> Unit
) : LinearLayout(context) {
  private val amount = text(sizeSp = 22f, bold = true)
  private val detail = text(sizeSp = 13f, bold = false)
  private val shape = GradientDrawable().apply {
    cornerRadius = dp(14f)
  }
  private val touchSlop = ViewConfiguration.get(context).scaledTouchSlop
  private var downX = 0f
  private var downY = 0f
  private var dragging = false

  init {
    orientation = VERTICAL
    gravity = Gravity.CENTER
    background = shape
    minimumWidth = dp(64f).toInt()
    minimumHeight = dp(48f).toInt()
    setPadding(dp(14f).toInt(), dp(6f).toInt(), dp(14f).toInt(), dp(6f).toInt())
    addView(amount)
    addView(detail)
  }

  fun show(content: BubbleContent, stale: Boolean) {
    val line = if (stale) content.staleDetail else content.detail
    amount.text = content.amount
    amount.setTextColor(if (stale) Color.WHITE else Color.parseColor(content.amountColor))
    detail.text = line
    detail.visibility = if (line == null) View.GONE else View.VISIBLE
    detail.setTextColor(if (stale) Color.WHITE else Color.parseColor(content.detailColor))
    // Keeps the edge visible on both the light and the dark map.
    shape.setStroke(dp(1.5f).toInt(), Color.parseColor(content.border))
    shape.setColor(Color.parseColor(if (stale) content.staleBackground else content.background))
    contentDescription = if (stale) "${content.label} $line" else content.label
  }

  override fun onInterceptTouchEvent(event: MotionEvent) = true

  // Taps go through performClick below.
  @SuppressLint("ClickableViewAccessibility")
  override fun onTouchEvent(event: MotionEvent): Boolean {
    val dx = event.rawX - downX
    val dy = event.rawY - downY
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> {
        downX = event.rawX
        downY = event.rawY
        dragging = false
      }
      MotionEvent.ACTION_MOVE -> {
        if (!dragging && hypot(dx, dy) > touchSlop) {
          dragging = true
          onDragStart()
        }
        if (dragging) {
          onDrag(dx.toInt(), dy.toInt())
        }
      }
      MotionEvent.ACTION_UP -> if (dragging) onDragEnd() else performClick()
      MotionEvent.ACTION_CANCEL -> if (dragging) onDragEnd()
    }
    return true
  }

  private fun text(sizeSp: Float, bold: Boolean) = TextView(context).apply {
    setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp)
    typeface = Typeface.create("sans-serif-condensed", if (bold) Typeface.BOLD else Typeface.NORMAL)
    includeFontPadding = false
    maxLines = 1
    gravity = Gravity.CENTER
  }

  private fun dp(value: Float) = value * resources.displayMetrics.density
}
