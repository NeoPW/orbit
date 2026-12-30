package dev.neopw.orbit.reminders

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import dev.neopw.orbit.MainActivity
import dev.neopw.orbit.R

/** The channels and the notifications Orbit shows on the phone. */
object Notifier {
  const val EXTRA_ROUTE = "orbit_route"
  private const val REMINDERS = "reminders"
  private const val FOCUS = "focus"
  const val ONGOING_ID = 1
  private const val WORKOUT = "workout"
  private const val WORKOUT_ONGOING = "workout_ongoing"
  private const val WORKOUT_ID = 2
  private val WORKOUT_VIBRATION = longArrayOf(0, 300, 150, 300, 150, 300)

  private fun channels(context: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = context.getSystemService(NotificationManager::class.java)
    manager.createNotificationChannel(NotificationChannel(REMINDERS, "Reminders", NotificationManager.IMPORTANCE_HIGH))
    manager.createNotificationChannel(NotificationChannel(FOCUS, "Focus session", NotificationManager.IMPORTANCE_LOW))
    // Sound (the channel default) and a long vibration, so the end of a rest is noticed.
    val workout = NotificationChannel(WORKOUT, "Workout alerts", NotificationManager.IMPORTANCE_HIGH)
    workout.enableVibration(true)
    workout.vibrationPattern = WORKOUT_VIBRATION
    manager.createNotificationChannel(workout)
    manager.createNotificationChannel(NotificationChannel(WORKOUT_ONGOING, "Running workout", NotificationManager.IMPORTANCE_LOW))
  }

  fun allowed(context: Context): Boolean =
    Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
      ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED

  /** Opens the app (or brings it to the front) with the route; the plugin hands it to the web app. */
  private fun open(context: Context, requestCode: Int, route: String): PendingIntent {
    val intent = Intent(context, MainActivity::class.java)
      .putExtra(EXTRA_ROUTE, route)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    return PendingIntent.getActivity(context, requestCode, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  fun showReminder(context: Context, reminder: StoredReminder) {
    if (!allowed(context)) return
    channels(context)
    val workout = reminder.channel == WORKOUT
    val builder = NotificationCompat.Builder(context, if (workout) WORKOUT else REMINDERS)
      .setSmallIcon(R.drawable.ic_notification)
      .setContentTitle(reminder.title)
      .setContentText(reminder.body)
      .setAutoCancel(true)
      .setContentIntent(open(context, reminder.id, reminder.route))
    if (workout) {
      // Before Android 8 there are no channels: the notification itself asks for sound and vibration.
      builder
        .setPriority(NotificationCompat.PRIORITY_HIGH)
        .setDefaults(NotificationCompat.DEFAULT_SOUND)
        .setVibrate(WORKOUT_VIBRATION)
        .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
    }
    NotificationManagerCompat.from(context).notify(reminder.id, builder.build())
  }

  fun showOngoing(context: Context, title: String, body: String) {
    if (!allowed(context)) return
    channels(context)
    val notification = NotificationCompat.Builder(context, FOCUS)
      .setSmallIcon(R.drawable.ic_notification)
      .setContentTitle(title)
      .setContentText(body)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setContentIntent(open(context, ONGOING_ID, "/focus"))
      .build()
    NotificationManagerCompat.from(context).notify(ONGOING_ID, notification)
  }

  private fun action(context: Context, requestCode: Int, name: String): PendingIntent {
    val intent = Intent(context, WorkoutActionReceiver::class.java).setAction(name)
    return PendingIntent.getBroadcast(context, requestCode, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  /**
   * The ongoing notification of a running workout: its running time and, during a rest, the countdown, what comes
   * next and +15 s, Skip and Open. The system counts the times, so they tick while the app sleeps.
   */
  fun showWorkout(context: Context, state: WorkoutState) {
    if (!allowed(context)) return
    channels(context)
    val now = System.currentTimeMillis()
    val elapsed = SystemClock.elapsedRealtime()
    val rest = state.rest?.takeIf { it.endsAt > now }
    val views = RemoteViews(context.packageName, R.layout.notification_workout)
    views.setTextViewText(R.id.workout_title, state.title)
    views.setChronometer(R.id.workout_running, elapsed - (now - state.startedAt), null, true)
    views.setViewVisibility(R.id.workout_rest, if (rest == null) View.GONE else View.VISIBLE)
    if (rest != null) {
      views.setTextViewText(R.id.workout_next, rest.next)
      views.setChronometer(R.id.workout_countdown, elapsed + (rest.endsAt - now), null, true)
      views.setChronometerCountDown(R.id.workout_countdown, true)
    }
    val builder = NotificationCompat.Builder(context, WORKOUT_ONGOING)
      .setSmallIcon(R.drawable.ic_notification)
      .setStyle(NotificationCompat.DecoratedCustomViewStyle())
      .setCustomContentView(views)
      .setCustomBigContentView(views)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setContentIntent(open(context, WORKOUT_ID, state.route))
    if (rest != null) {
      builder
        .addAction(0, "+15 s", action(context, 1, WorkoutActionReceiver.MORE))
        .addAction(0, "Skip", action(context, 2, WorkoutActionReceiver.SKIP))
        .addAction(0, "Open", open(context, WORKOUT_ID, state.route))
    }
    NotificationManagerCompat.from(context).notify(WORKOUT_ID, builder.build())
  }

  fun clearWorkout(context: Context) {
    NotificationManagerCompat.from(context).cancel(WORKOUT_ID)
  }

  fun clearOngoing(context: Context) {
    NotificationManagerCompat.from(context).cancel(ONGOING_ID)
  }
}
