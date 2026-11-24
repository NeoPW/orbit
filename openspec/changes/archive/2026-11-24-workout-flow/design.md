# Design

## Context

- **Session screen.** [SessionScreen.tsx](../../../src/features/workouts/ui/SessionScreen.tsx) renders:
  - a name `TextField`
  - a running-time line that updates every 15 s
  - one `ExerciseCard` per exercise, with a "Last time" text line, the logged sets, and a single `NextSet` form that is remounted after each set
  - an "Add exercise" `Select`
  - a footer with Discard and Finish
- **Domain.** `domain/sessions.ts` already validates, formats and prefills sets (`prefill(lastSets, logged)`).
- **Android.** Alarms run through the reminders plugin, which replaces its whole list on every `schedule` call. `AndroidReminderRunner` rebuilds that list from the database (habits, deadlines, the focus limit) after each write, debounced by 1 s. The focus limit is already a reminder with `check: null`, so it is shown without asking the server.
- **Sound and vibration.** `features/notifications/sound.ts` has a Web Audio chime. There is no vibration yet, and the manifest lacks `VIBRATE`.
- **Platform.** Android's WebView has no Screen Wake Lock API.

## Goals / Non-Goals

**Goals:**
- Logging a planned set takes one tap.
- The timers stay correct after the app was in the background, because time is computed, not ticked.
- Timer alerts come on a locked phone without new alarm code in Kotlin.

**Non-Goals:**
- Syncing timers.
- Timers on the desktop. The workout screens are phone-only.
- A foreground service. The system alarms are enough.

## Decisions

### 1. Schema: four nullable columns and a new type
`exercises` gets four nullable integer columns:
- `rest_seconds` (null means 90)
- `hold_seconds` (null means 30)
- `rounds` (null means 3)
- `switch_seconds` (null means 10)

`EXERCISE_KINDS` gains `timed`. The type is a plain text column (no CHECK), so the type itself needs no migration. The columns do, generated with `npm run db:generate` and `npm run db:generate:server`. Defaults live in the domain, not in the database, so rows from older builds read correctly.

A timed set uses `duration_seconds` only. An older app build that meets a `timed` exercise shows it like an unknown type, which is acceptable because a single user updates both apps.

Alternative considered: storing the rounds settings on the workout instead of the exercise. That's more flexible, but needs a per-workout exercise structure that doesn't exist yet (`exercise_ids` is a plain list).

### 2. Planned rows are derived, not stored
`setRows(lastSets, logged)` in `domain/sessions.ts` returns:
- the done rows (the logged sets)
- planned rows, each suggesting last time's set at that index
- one open row, suggesting `prefill(...)`

Each row carries last time's set at its index for the "Last" column. Nothing new is persisted: a row becomes a set only when it is checked, through the existing `logSet`.

The UI holds the edited values per row index. A value counts as "suggested" (shown muted) until its field changes.

Alternative considered: storing planned sets in the database. That would create half-finished data that sync and finishing would both have to handle.

### 3. Timers as pure schedules in a device-local store
In `domain/timers.ts`:
- **Rest:** `{ exerciseId, endsAt }`. Remaining time is `endsAt − now`; ±15 s moves `endsAt`.
- **Run:** `{ exerciseId, startedAt, pausedAt, pausedMs, hold, switch, rounds }`. `runState(run, now)` computes the phase, the round, the time left, the number of finished holds, and every future phase change as instants. Pausing records `pausedAt`, and resuming adds the paused time to `pausedMs`.

`ui/workout-timers.ts` keeps one rest timer and one run in a module store, with a subscribe hook and `useSyncExternalStore`. It mirrors the store to `localStorage` so a reload keeps it; the timers stay on the device and aren't synced. A 250 ms tick runs only while something is showing a timer.

Two kinds of side effect follow from the store:
- **Logging holds.** The session screen's runner logs one set for each finished hold that isn't logged yet. It keeps a `loggedHolds` count in the run, which avoids double logging after a return from the background.
- **Sound and vibration.** These fire when a phase boundary is crossed while the app is visible. On a locked phone the system notification takes over.

Alternative considered: `setInterval` counters. Those drift and stop when the app is in the background.

### 4. Android alerts through the existing reminder plan
`AndroidReminderRunner` subscribes to the timer store and adds its alerts to the planned list as `PhoneReminder`s, with `check: null` and route `/workouts/sessions/<id>`:
- the rest end ("Rest over")
- each future phase change of the run ("Hold", "Switch", "<name> done")

The ids come from `reminderId('timer:…')`. Any change to the timers runs the plan again, debounced like database changes but with a 100 ms delay so a skip lands quickly. Because `schedule` replaces the whole list, skipping or changing a timer removes its stale alarms. The timer alerts are only included while the page is hidden (the phone is locked or the app is in the background). When the page hides, the plan runs at once rather than debounced; when it returns, the alerts are removed. That way an open app gives only the in-app sound and never a second notification sound. The timer alerts are added even while reminders are switched off, like the focus limit.

Alternative considered: separate Kotlin commands for the timer. That means more native code and a second list for the plugin to manage.

### 5. Keeping the screen on
- **Android:** the reminders plugin gets a `keep_screen_on` command (`{ on: boolean }`). In Kotlin it sets or clears `WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON` on the activity's window on the UI thread. Rust forwards it like `show_ongoing`.
- **Browser:** `src/platform/notify.ts` uses `navigator.wakeLock.request('screen')` when it exists, and re-requests it when the page becomes visible again.
- **Desktop:** does nothing.

The session screen calls the command on mount while the session is running, and again with `false` on unmount or finish.

### 6. Feedback: sounds and vibration
`features/workouts/ui/feedback.ts` plays three tones built from the existing chime pattern: a short tick for a phase change, a two-tone for the end of rest, and the chime for a finished run. It calls `navigator.vibrate` with short patterns, skips it when the call doesn't exist, and adds the `VIBRATE` permission to the Android manifest. Checking off a set gives a 10 ms tap. With reduced motion, the done-row animation is dropped, but sounds and vibration stay.

### 7. Layout
- **Header:** `position: sticky; top: 0`, with the name (a button that opens a rename sheet), the clock, Finish and a ⋮ menu. The footer goes away.
- **Rest bar:** `position: sticky; bottom: 0` inside the screen's scroll container, above the bottom navigation. The screen gets bottom padding while the bar is shown, so the last card stays reachable.
- **Rows:** a grid of set number, last, the value fields and a 44 px check button. Fields use `inputMode` numeric or decimal and select their content on focus.
- **Type colours:** fixed item colours from the hue system, in `domain/workouts.ts`: strength `h255`, bodyweight `h140`, endurance `h25`, timed `h300`.

## Risks / Trade-offs

- **[The alarm list is rebuilt on every set]** → The work is tiny (one `schedule` call, debounced) and it also happens today on every database write.
- **[A timer may still be counting after its exercise has been removed]** → The store is cleared on finish, discard, or when its exercise leaves the session.
- **[Sound in the WebView needs a user gesture first]** → The first check or Start is a gesture, and the audio context is created then and kept.
- **[Notifications every 10–30 s while stretching with the phone locked]** → They only come while a run is going on, and that's the point of the run. They use the default notification channel.
