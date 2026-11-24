# Proposal

## Why

Logging a workout on the phone feels like filling in a form (feedback: "style workout tracker properly", "timer for sets / rest, automatic timer function with sound for rounds especially for stretching workouts", and "make it feel nice and not clunky"). The current session screen has these problems:
- An editable name field sits at the top, and a running time updates once a minute.
- The prefilled values look the same as typed ones, and "last time" is one line of text.
- Every set takes one full form submit.
- There is no rest timer, no support for timed stretches, and no colour.
- Finish and Discard are only reachable by scrolling to the end of the page.
- The screen locks mid-workout.

## What Changes

- **Session header:** a sticky bar with the session's name (tap to rename), a live clock, Finish, and Discard in a menu. It replaces the name field and the footer, so Finish is reachable without scrolling (docs/SPEC.md §6, workout session).
- **Set rows:** each exercise shows its sets as rows.
  - Logged sets are shown as done.
  - Last time's remaining sets appear as planned rows. Their values are muted suggestions until changed, and one tap on a row's check logs it.
  - After the planned rows, one more row is always open, so sets can be added freely.

  The "Last time" text line becomes a column in the rows.
- **Rest timer:** checking off a set starts a countdown in a bar above the bottom navigation, with the exercise's rest time (90 s until changed). The bar offers −15 s, +15 s and Skip. Changing the time also becomes that exercise's rest. At zero the app plays a sound and vibrates.
- **Timed exercises:** a new exercise type with a hold time, rounds and a switch time, for stretching. Running it counts the hold and switch phases with a sound and vibration at each change and a chime at the end, and each finished hold is logged as a set.
- **Alerts when locked:** on Android, the end of the rest timer and every change of a timed exercise's phase are also scheduled as system notifications. They come when the phone is locked or the app is in the background.
- **Screen stays awake** while a running session is open.
- **Adding exercises:** "Add exercise" opens a sheet with a search instead of a dropdown at the end of the page.
- **Colour by type:** each exercise type has its own colour, shown as a stripe on the session cards and a dot in the exercise list.
- **Schema:** the `exercises` table gets the nullable columns `rest_seconds`, `hold_seconds`, `rounds` and `switch_seconds`, and the type `timed` (new migration). Sets of timed exercises use the existing `duration_seconds`.

Out of scope:
- Saving a session's changes back into its workout.
- Collapsing exercise cards.
- Plus/minus steppers for values.
- Supersets or circuits across exercises.
- Spoken cues.
- Workouts on the desktop.
- Changing the Workouts screen beyond the type colours.

This change is larger than the usual ~15 tasks. It is kept as one change on request, with its tasks grouped in phases.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `workouts`:
  - "Exercises" adds the timed type
  - "Session name" becomes a header to tap
  - "Log sets" covers set rows and timed sets
  - "Last time" covers the suggestions in planned rows
  - new: session header, planned rows, rest timer, timed exercises run, screen awake, add-exercise sheet, type colours
- `notifications`: a new requirement for the workout timer alerts on Android, scheduled with the other reminders.

## Impact

- **Schema:** `src/core/db/schema.ts` (`EXERCISE_KINDS` + 4 columns on `exercises`), a new migration in `drizzle/`, and a server migration via `npm run db:generate:server`.
- **Domain:** `src/features/workouts/domain/` gets:
  - timed set validation and formatting
  - the planned rows
  - the rest and interval timers as pure functions of their start, pauses and settings
- **UI:** `SessionScreen.tsx` is split into the header, set rows, rest bar, timed runner and add sheet; `ExerciseSheet.tsx` gets the timed fields; `WorkoutsScreen.tsx` gets the type dots.
- **Feedback:** sounds next to `src/features/notifications/sound.ts`; vibration through `navigator.vibrate`, which adds the `VIBRATE` permission in the Android manifest.
- **Android:**
  - the reminder plan in `AndroidReminderRunner.tsx` includes the timer alerts (no new Kotlin for alerts)
  - a small `keep_screen_on` command in the reminders plugin (Kotlin + Rust + `src/platform/notify.ts`)
  - the browser build uses the Screen Wake Lock API when it exists
- No new packages.
