# Design

## Context

- **Data.**
  - `workouts` stores its exercises as a JSON id list (`exercise_ids`).
  - `session_exercises` has only `exercise_id` and `position`.
  - `session_sets` has `reps`, `weight_kg`, `distance` and `duration_seconds`. Bodyweight sets leave `weight_kg` null today.
  - Sync is last-write-wins per row, and the server tables are generated from the app schema.
- **Session UI.** [SessionScreen.tsx](../../../src/features/workouts/ui/SessionScreen.tsx) shows every exercise as a card with `SetRows`. Suggestions come from `setRows(lastSets, logged)` in `domain/sessions.ts`. Values are typed into inputs.
- **Timers.** Rest and run timers live in the device-local store `ui/workout-timers.ts`, mirrored to `localStorage`. While the app is hidden, `AndroidReminderRunner` adds their alerts to the reminder list. The Kotlin plugin replaces its whole alarm list on each `schedule`, and shows reminders on the `reminders` channel, which has no vibration set.
- **Android plugin.** It already has `show_ongoing` for the focus session (`Notifier.ONGOING_ID = 1`, the silent `focus` channel), plus `take_launch_route` for notification taps.
- **Charts.** `TrendChart` lives in `src/features/stats/ui/` and draws weekly or monthly points.

## Goals / Non-Goals

**Goals:**
- Plans, targets and history work the same for strength and bodyweight. Bodyweight includes weighted and assisted sets.
- Old data reads unchanged: a workout without a plan behaves exactly like today.
- One migration with only added columns. No column changes its meaning, except that bodyweight sets may now carry `weight_kg`.
- Notification actions work while the app is suspended.

**Non-Goals:**
- A foreground service, or keeping the WebView alive in the background.
- Storing suggestions or drafts in the database.

## Decisions

### 1. Schema: JSON plan columns, no new tables
One new migration (`npm run db:generate`, then `npm run db:generate:server`):

| Table | Column | Type | Meaning |
|---|---|---|---|
| `workouts` | `plan` | text JSON, nullable | `Record<exerciseId, PlanEntry>` |
| `workouts` | `days` | text JSON, nullable | weekdays `1..7` (Mon = 1), like `habits.weekdays` |
| `session_exercises` | `plan` | text JSON, nullable | the `PlanEntry` copied at start |
| `exercises` | `equipment` | text enum (`barbell`, `dumbbell`, `machine`), nullable | null means "Other"; strength only |
| `exercises` | `bar_kg` | real, nullable | the bar weight; only for `barbell` |
| `session_sets` | `warmup` | integer (boolean), not null, default 0 | |

The JSON shapes:
- `PlanEntry = { target: Target | null, supersetNext: boolean }`
- `Target = { sets, repMin, repMax: number | null, toFailure, warmups, progression: boolean, stepKg }`

`exercise_ids` stays the order and the membership. `plan` only adds data per exercise, and entries of exercises no longer in `exercise_ids` are ignored and dropped on the next save.

Bodyweight added weight reuses `session_sets.weight_kg`:
- null or 0 means none
- negative means assisted

Strength validation stays `≥ 0`.

Alternative considered: a `workout_exercises` table with one row per entry. It's cleaner relationally, but it needs `exercise_ids` migrated into rows plus a second sync table. A workout is edited as a whole in its form anyway, so one JSON value per workout row loses nothing under last-write-wins with a single user.

### 2. Progression is derived, never stored
`domain/plans.ts` has `suggest(target, lastWorkSets)`, which returns one suggested `SetValues` per planned set, following workout-plans "Suggestion from progression". It also has the `hint(...)` text.

`setRows` in `domain/sessions.ts` gets an optional target and the suggestions:
- planned rows run to `target.sets` when there is a target
- warm-up rows go first, built by `warmupRows(firstWorkWeight, warmups, repMin)` with floor rounding to 2.5

**Simplification decided here:** the mockups' three progression options ("+2.5 kg when every set reaches 8", "+1 rep per set until 12, then add weight", "same reps, less assistance") collapse into one rule, on or off, with a step:
- double progression covers all three, because adding the step to a negative added weight *is* less assistance
- a target without a top gives "+1 rep, no limit"

The rule is the same for strength and bodyweight; only the meaning of the weight differs.

### 3. History and bests are computed from sets
In `domain/history.ts`:
- `e1rm(weight, reps)` and `bestSet(kind, sets)`
- `isNewBest(kind, set, earlierSets)`: strength compares estimated one-rep max; bodyweight uses dominance on reps and added weight
- `weightMoved(sets)`, `compare(kind, now, last)` and `trend(kind, sessions, metric)`

`data/history-repository.ts` loads the finished work sets of one exercise, or of a session's exercises together with their earlier sets, in one query each. Single-user data sizes make computing on read fine. There is no cache or column for bests.

Alternative considered: storing a best flag per set at finish time. That goes stale when a past session is edited or deleted.

### 4. Equipment pictures
`domain/equipment.ts` turns a weight into data for the picture:
- `platesPerSide(weight, bar)`: a plate list, or null
- `dumbbellDiscs(weight)`: up to 4 disc sizes per side, from 10/5/2.5/1.25 kg
- `weightStack(weight)`: step 5 or 10, the pin plate, and the add-on
- `comparison(weight)`: a thing, its count, and the label

The pictures are small React components built from plain elements and inline SVG, coloured with theme tokens, with `role="img"` and the caption as the label. The comparison icons come from `lucide-react`, which is already a dependency (Car, Motorbike, Panda, WashingMachine, Dog, Microwave, Bike, Cat, Milk). The weight of a dumbbell set is one dumbbell, so weight moved doubles it (exercise-history "Weight moved"); bests and estimated one-rep max use the logged weight.

Alternative considered: equipment per workout entry instead of per exercise. Equipment belongs to the exercise ("Incline press" with dumbbells is a different exercise from "Incline press" on a machine).

### 5. Session UI structure and routes
New routes in `src/core/routing/routes.ts`, all phone-only like `workout-session`:
- `workout-exercise`: `/workouts/sessions/<id>/<sessionExerciseId>` (focus view)
- `workout-summary`: `/workouts/sessions/<id>/summary`
- `exercise-history`: `/workouts/exercises/<id>`

The session screen becomes:
- `SessionList` (the list, done or current states, supersets)
- `FocusView` (steppers, strip, done card, bodyweight variant)
- `ValueSheet` (keypad, ±chips, the equipment picture)
- `FinishSheet`
- `SessionSummary`

Unsaved values per row live in a small in-memory draft store keyed by `sessionExerciseId:rowIndex`, shared by the list, the focus view and "Same for all sets". It is never persisted. The "current" exercise is the one whose latest set was created last.

`TrendChart` moves to `src/core/ui/components/` with a generic point label, so stats and workouts share it without a cross-feature import.

### 6. Rest alerts and the ongoing workout notification
**Alert text.** When the session screen starts a rest countdown, it also stores on the `RestTimer` (device-local):
- `next: { sessionExerciseId, setIndex }`
- the alert title and body

It builds them from the focus or list suggestion it already has. `timerReminders` uses them, with the route `/workouts/sessions/<id>/<sessionExerciseId>`, and marks the reminder `channel: 'workout'`.

**Workout channel.** `StoredReminder` and `AndroidReminder` get an optional `channel`. `Notifier` creates a new `workout` channel with `IMPORTANCE_HIGH`, the channel's default notification sound and `enableVibration(true)` with a pattern. The alarm sound was dropped: alarm tones can ring far longer than a rest alert should. A new channel id is needed because Android channel settings can't change after creation.

**Ongoing notification.** New plugin commands:
- `show_workout({ title, startedAt, route, rest: { endsAt, next, reminderId } | null })`
- `clear_workout()`

They use id 2 on a silent `workout_ongoing` channel. A custom layout (`notification_workout.xml`, decorated style) holds two chronometers, so the running time stays visible while a rest counts down:
- the running time counts up from `startedAt`
- during rest a second one counts down to `endsAt` (`setChronometerCountDown`, API 24+, the app's minSdk) beside what comes next

Both tick without the WebView. A `WorkoutNotificationRunner` (mounted next to `AndroidReminderRunner`) calls `show_workout` whenever the running session or the timers change, and calls `clear_workout` when no session runs. Elsewhere `src/platform/notify.ts` makes these no-ops.

**Actions.** +15 s and Skip are `PendingIntent.getBroadcast` to a new `WorkoutActionReceiver`. It:
1. updates the stored rest reminder in `ReminderStore`: moves `at` by 15 s or removes it, then reschedules or cancels that one alarm through `AlarmScheduler`
2. re-shows the ongoing notification from the state saved by the last `show_workout`
3. appends `{ action, timer }` to a pending list in shared preferences, `timer` being the web app's countdown (JSON, opaque to Kotlin) that `show_workout` handed over
4. if the plugin is alive, triggers a `workoutAction` plugin event

The web app applies pending actions to the timer store (`adjustRest`, `setRest(null)`, and `setRestSeconds` for +15 s). The countdown sent with the action lets it restore one the app closed on return before taking the action, and leave a newer one alone. It applies them in three places:
- on that event
- on start
- when it becomes visible

It reads them with `take_workout_actions`. After that, the normal plan runs again and agrees with what Kotlin already did.

Alternative considered: Kotlin owning the rest timer outright. That splits the source of truth during normal in-app use; the web store stays authoritative and Kotlin only patches while the app sleeps.

### 7. Finishing
`finishSession(db, clock, id, { addToPlan: string[] })` does everything in one `db.batch()`:
- soft-deletes session exercises without sets
- appends the ticked exercise ids to the workout's `exercise_ids` (no plan entry)
- writes the log entry and the habit check as today

The route then goes to `workout-summary`. "Exercises added during the session" are the session's exercises not in the workout's `exercise_ids` at finish time.

## Risks / Trade-offs

- **[An older app build syncs workout rows without the new columns]** → The server and every client must be updated together (single user). The release notes and the verification task check this. Nullable columns mean old rows stay valid.
- **[JSON plan entries drift from `exercise_ids`]** → The domain reads entries only for ids in `exercise_ids`, and the form writes both together.
- **[Notification actions race with the open app]** → Actions are applied in order through the same timer store. The Kotlin patch only touches the rest reminder, which the next plan replaces with the same result.
- **[Chronometer countdown shows negative time if the app never clears it]** → The receiver and the rest alert both re-show the notification without rest once `endsAt` passes, and the alert's reminder fire does the same.
- **[History queries over all sets]** → They're fine for one person's data. If needed later, add an index on `session_sets.session_exercise_id`.
- **[Change size]** → Phased tasks, each phase verifiable on its own (see tasks.md).

## Migration Plan

1. Schema task: generate the app and server migrations. Check that both contain only `ALTER TABLE … ADD COLUMN`.
2. Deploy the server migration before installing the new phone build. The desktop build updates in the same release (1.3.0).
3. Rollback: the columns are additive, so an older build ignores them. Data written in them is lost to it but not corrupted.
