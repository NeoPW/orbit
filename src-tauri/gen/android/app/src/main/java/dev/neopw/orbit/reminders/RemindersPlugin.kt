package dev.neopw.orbit.reminders

import android.Manifest
import android.app.Activity
import android.content.Context
import android.media.AudioAttributes
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.view.WindowManager
import app.tauri.PermissionState
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.Permission
import app.tauri.annotation.PermissionCallback
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSArray
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import org.json.JSONObject

@InvokeArg
class CheckArg {
  var kind: String = ""
  var id: String = ""
  var date: String? = null
}

@InvokeArg
class ReminderArg {
  var id: Int = 0
  /** Epoch milliseconds. */
  var at: Long = 0
  var title: String = ""
  var body: String = ""
  var route: String = "/home"
  var check: CheckArg? = null
  var channel: String? = null
}

@InvokeArg
class ServerArg {
  var url: String = ""
  var token: String = ""
  var schemaVersion: Int = 0
}

@InvokeArg
class ScheduleArgs {
  var reminders: List<ReminderArg> = emptyList()
  var server: ServerArg? = null
}

@InvokeArg
class ScreenArgs {
  var on: Boolean = false
}

@InvokeArg
class VibrateArgs {
  /** Like navigator.vibrate: on, off, on, … in milliseconds. */
  var pattern: List<Long> = emptyList()
}

@InvokeArg
class WorkoutRestArg {
  /** Epoch milliseconds. */
  var endsAt: Long = 0
  var next: String = ""
  var reminderId: Int = 0
  /** The web app's countdown, handed back with a notification action. */
  var timer: String = ""
}

@InvokeArg
class WorkoutArgs {
  var title: String = ""
  /** Epoch milliseconds. */
  var startedAt: Long = 0
  var route: String = "/workouts"
  var rest: WorkoutRestArg? = null
}

@InvokeArg
class OngoingArgs {
  var title: String = ""
  var body: String = ""
}

/** Reminders, the ongoing notifications and notification taps and actions for the web app (see src-tauri/src/reminders.rs). */
@TauriPlugin(permissions = [Permission(strings = [Manifest.permission.POST_NOTIFICATIONS], alias = "notifications")])
class RemindersPlugin(private val activity: Activity) : Plugin(activity) {
  companion object {
    private var instance: RemindersPlugin? = null

    /** Tells the web app, while it is alive, that a workout notification action waits to be taken. */
    fun workoutAction() {
      instance?.trigger("workoutAction", JSObject())
    }
  }

  init {
    instance = this
  }

  @Command
  fun schedule(invoke: Invoke) {
    val args = invoke.parseArgs(ScheduleArgs::class.java)
    val next = args.reminders.map { r ->
      val check = r.check?.let { c -> JSONObject().put("kind", c.kind).put("id", c.id).apply { c.date?.let { put("date", it) } } }
      StoredReminder(r.id, r.at, r.title, r.body, r.route, check, r.channel)
    }
    val server = args.server?.let { ServerSettings(it.url, it.token, it.schemaVersion) }
    val previous = ReminderStore.load(activity)
    ReminderStore.save(activity, next, server)
    AlarmScheduler.replace(activity, previous, next)
    invoke.resolve()
  }

  @Command
  fun showOngoing(invoke: Invoke) {
    val args = invoke.parseArgs(OngoingArgs::class.java)
    Notifier.showOngoing(activity, args.title, args.body)
    invoke.resolve()
  }

  /** Keeps the screen on while a workout session is open (or lets it turn off again). */
  @Command
  fun keepScreenOn(invoke: Invoke) {
    val args = invoke.parseArgs(ScreenArgs::class.java)
    activity.runOnUiThread {
      if (args.on) activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
      else activity.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
      invoke.resolve()
    }
  }

  /** Vibrates for the workout timers. The WebView's navigator.vibrate does not reliably reach the motor, so the app vibrates natively. */
  /** Back on Home: the app goes to the background instead of closing, so it keeps what is in memory. */
  @Command
  fun minimize(invoke: Invoke) {
    activity.runOnUiThread {
      activity.moveTaskToBack(true)
      invoke.resolve()
    }
  }

  @Command
  fun vibrate(invoke: Invoke) {
    val pattern = invoke.parseArgs(VibrateArgs::class.java).pattern.filter { it >= 0 }
    val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      (activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager).defaultVibrator
    } else {
      @Suppress("DEPRECATION")
      activity.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
    }
    if (pattern.isNotEmpty() && vibrator.hasVibrator()) {
      // A waveform starts with a pause; alarm usage keeps it working when touch vibration is turned off.
      val timings = (listOf(0L) + pattern).toLongArray()
      val attributes = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build()
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        @Suppress("DEPRECATION")
        vibrator.vibrate(VibrationEffect.createWaveform(timings, -1), attributes)
      } else {
        @Suppress("DEPRECATION")
        vibrator.vibrate(timings, -1, attributes)
      }
    }
    invoke.resolve()
  }

  @Command
  fun showWorkout(invoke: Invoke) {
    val args = invoke.parseArgs(WorkoutArgs::class.java)
    val rest = args.rest?.let { WorkoutRest(it.endsAt, it.next, it.reminderId, it.timer) }
    val state = WorkoutState(args.title, args.startedAt, args.route, rest)
    WorkoutStore.save(activity, state)
    Notifier.showWorkout(activity, state)
    invoke.resolve()
  }

  @Command
  fun clearWorkout(invoke: Invoke) {
    WorkoutStore.save(activity, null)
    Notifier.clearWorkout(activity)
    invoke.resolve()
  }

  @Command
  fun takeWorkoutActions(invoke: Invoke) {
    val list = JSArray()
    for ((action, timer) in WorkoutStore.takeActions(activity)) {
      list.put(JSObject().put("action", action).put("timer", timer))
    }
    invoke.resolve(JSObject().put("actions", list))
  }

  @Command
  fun clearOngoing(invoke: Invoke) {
    Notifier.clearOngoing(activity)
    invoke.resolve()
  }

  @Command
  fun takeLaunchRoute(invoke: Invoke) {
    val result = JSObject()
    result.put("route", LaunchRoute.take())
    invoke.resolve(result)
  }

  private fun stateResult(invoke: Invoke) {
    val result = JSObject()
    result.put("granted", Notifier.allowed(activity))
    invoke.resolve(result)
  }

  @Command
  fun permissionState(invoke: Invoke) {
    stateResult(invoke)
  }

  @Command
  fun requestPermission(invoke: Invoke) {
    if (Notifier.allowed(activity) || getPermissionState("notifications") == PermissionState.GRANTED) stateResult(invoke)
    else requestPermissionForAlias("notifications", invoke, "permissionAnswered")
  }

  @PermissionCallback
  fun permissionAnswered(invoke: Invoke) {
    stateResult(invoke)
  }
}
