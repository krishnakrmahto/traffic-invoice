package expo.modules.ridebubble

import android.content.Context
import android.content.res.ColorStateList
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.util.TypedValue
import android.view.View
import android.widget.Button
import android.widget.LinearLayout

/** The buttons under the pill. Large, because the phone is usually on a mount. */
internal class BubblePanel(
  context: Context,
  onTogglePause: () -> Unit,
  onOpen: () -> Unit
) : LinearLayout(context) {
  private val pause = button(onTogglePause)
  private val open = button(onOpen)

  init {
    orientation = HORIZONTAL
    setPadding(0, dp(6f), 0, 0)
    addView(pause)
    addView(open, LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT))
  }

  fun show(content: BubbleContent) {
    pause.text = content.pauseLabel
    pause.visibility = if (content.pauseLabel == null) View.GONE else View.VISIBLE
    open.text = content.openLabel
    (open.layoutParams as LayoutParams).leftMargin = if (content.pauseLabel == null) 0 else dp(6f)
    for (button in listOf(pause, open)) {
      val color = Color.parseColor(content.buttonTextColor)
      val shape = GradientDrawable().apply {
        cornerRadius = dp(14f).toFloat()
        setColor(Color.parseColor(content.buttonBackground))
        setStroke(dp(1.5f), color)
      }
      button.setTextColor(color)
      button.background = RippleDrawable(ColorStateList.valueOf(PRESSED), shape, null)
      // Setting a background can bring its own padding along.
      button.setPadding(dp(16f), 0, dp(16f), 0)
    }
  }

  private fun button(onPress: () -> Unit) = Button(context).apply {
    setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
    typeface = Typeface.create("sans-serif-condensed", Typeface.BOLD)
    isAllCaps = false
    stateListAnimator = null
    maxLines = 1
    minimumWidth = 0
    minWidth = 0
    minimumHeight = dp(56f)
    minHeight = dp(56f)
    setOnClickListener { onPress() }
  }

  private fun dp(value: Float) = (value * resources.displayMetrics.density).toInt()

  private companion object {
    const val PRESSED = 0x33000000
  }
}
