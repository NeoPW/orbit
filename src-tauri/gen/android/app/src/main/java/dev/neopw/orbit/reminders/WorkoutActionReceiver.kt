package dev.neopw.orbit.reminders

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * +15 s and Skip of the ongoing workout notification: moves or cancels the rest alert, shows the changed countdown,
 * and keeps the action for the web app, telling it when it is alive.
 */
class WorkoutActionReceiver : BroadcastReceiver() {
  companion object {
    const val MORE = "dev.neopw.orbit.WORKOUT_MORE"
    const val SKIP = "dev.neopw.orbit.WORKOUT_SKIP"
    private const val MORE_MS = 15_000L
  }

  override fun onReceive(context: Context, intent: Intent) {
    val action = when (intent.action) {
      MORE -> "more"
      SKIP -> "skip"
      else -> return
    }
    val state = WorkoutStore.load(context) ?: return
    val rest = state.rest ?: return
    val next = if (action == "more") rest.copy(endsAt = rest.endsAt + MORE_MS) else null

    val previous = ReminderStore.load(context)
    val others = previous.filter { it.id != rest.reminderId }
    val alert = next?.let { r ->
      val stored = previous.firstOrNull { it.id == r.reminderId }
        ?: StoredReminder(r.reminderId, r.endsAt, "Rest over", r.next, state.route, null, "workout")
      stored.copy(at = r.endsAt)
    }
    val reminders = others + listOfNotNull(alert)
    ReminderStore.save(context, reminders, ReminderStore.server(context))
    AlarmScheduler.replace(context, previous, reminders)

    val changed = state.copy(rest = next)
    WorkoutStore.save(context, changed)
    Notifier.showWorkout(context, changed)
    WorkoutStore.addAction(context, action, rest.timer)
    RemindersPlugin.workoutAction()
  }
}
