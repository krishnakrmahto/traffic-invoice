package expo.modules.ridebubble

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class RideBubbleModule : Module() {
  private val context: Context
    get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()
  private val main = Handler(Looper.getMainLooper())
  private val lazyBubble = lazy {
    RideBubble(
      context,
      onOpen = { sendEvent("onOpen") },
      onPauseChange = { paused -> sendEvent("onPauseChange", mapOf("paused" to paused)) }
    )
  }
  private val bubble by lazyBubble

  override fun definition() = ModuleDefinition {
    Name("RideBubble")

    Events("onOpen", "onPauseChange")

    Function("isAllowed") {
      Settings.canDrawOverlays(context)
    }

    AsyncFunction("openPermissionSettings") {
      val intent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:${context.packageName}"))
      context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    AsyncFunction("update") { content: BubbleContent ->
      bubble.update(content)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("hide") {
      bubble.hide()
    }.runOnQueue(Queues.MAIN)

    OnActivityEntersForeground {
      main.post { bubble.appInFront = true }
    }

    OnActivityEntersBackground {
      main.post { bubble.appInFront = false }
    }

    // The context may already be gone in these two, so never create the bubble here.
    OnActivityDestroys {
      main.post { if (lazyBubble.isInitialized()) bubble.onAppClosed() }
    }

    OnDestroy {
      main.post { if (lazyBubble.isInitialized()) bubble.hide() }
    }
  }
}
