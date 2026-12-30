package dev.neopw.orbit.reminders

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

/** The rest countdown as the ongoing workout notification shows it; `timer` is the web app's own, handed back with an action. */
data class WorkoutRest(val endsAt: Long, val next: String, val reminderId: Int, val timer: String)

data class WorkoutState(val title: String, val startedAt: Long, val route: String, val rest: WorkoutRest?)

/**
 * The running workout as last shown, and the notification actions the web app has not taken yet, kept in private
 * preferences so the actions work while the app is asleep or closed.
 */
object WorkoutStore {
  private const val PREFS = "orbit_workout"
  private const val STATE = "state"
  private const val ACTIONS = "actions"

  private fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  fun save(context: Context, state: WorkoutState?) {
    val json = state?.let { s ->
      val rest = s.rest?.let { JSONObject().put("endsAt", it.endsAt).put("next", it.next).put("reminderId", it.reminderId).put("timer", it.timer) }
      JSONObject().put("title", s.title).put("startedAt", s.startedAt).put("route", s.route).put("rest", rest ?: JSONObject.NULL)
    }
    prefs(context).edit().putString(STATE, json?.toString()).apply()
  }

  fun load(context: Context): WorkoutState? {
    val text = prefs(context).getString(STATE, null) ?: return null
    val o = JSONObject(text)
    val rest = o.optJSONObject("rest")?.let { WorkoutRest(it.getLong("endsAt"), it.getString("next"), it.getInt("reminderId"), it.getString("timer")) }
    return WorkoutState(o.getString("title"), o.getLong("startedAt"), o.getString("route"), rest)
  }

  fun addAction(context: Context, action: String, timer: String) {
    val list = JSONArray(prefs(context).getString(ACTIONS, null) ?: "[]")
    list.put(JSONObject().put("action", action).put("timer", timer))
    prefs(context).edit().putString(ACTIONS, list.toString()).apply()
  }

  /** The pending actions in order, which are then forgotten. */
  fun takeActions(context: Context): List<Pair<String, String>> {
    val list = JSONArray(prefs(context).getString(ACTIONS, null) ?: "[]")
    prefs(context).edit().remove(ACTIONS).apply()
    return (0 until list.length()).map { list.getJSONObject(it).let { o -> o.getString("action") to o.getString("timer") } }
  }
}
