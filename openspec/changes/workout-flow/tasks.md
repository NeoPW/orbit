# Tasks

## 1. Data and domain

- [x] 1.1 `src/core/db/schema.ts`:
  - `timed` in `EXERCISE_KINDS`
  - the nullable integer columns `rest_seconds`, `hold_seconds`, `rounds` and `switch_seconds` on `exercises`

  Run `npm run db:generate` (a new `drizzle/` migration adding only the four columns) and `npm run db:generate:server`. Verify that both SQL files contain only the `ALTER TABLE` statements
- [x] 1.2 `exercises-repository.ts`:
  - save the timed settings (null for other types)
  - `setRestSeconds(id, seconds)`, clamped to 15–600

  `domain/workouts.ts`:
  - the defaults (rest 90, hold 30, rounds 3, switch 10)
  - the type colours

  Tests for workouts "Create a timed exercise", "Change the rounds" and the clamping; `npx vitest run src/features/workouts` passes
- [x] 1.3 `domain/sessions.ts`: timed validation (seconds or `m:ss`) and formatting (`m:ss`), and `setRows(lastSets, logged)` (design.md §2). Tests for workouts "Timed set", "Prefill the first set", "Prefill past last time's sets", "Never done", "More sets than last time" and the invalid-input errors; tests pass
- [x] 1.4 `domain/timers.ts`:
  - the rest timer (start, ±15 s, remaining)
  - `runState` (phase, round, time left, finished holds, future phase changes) with pause and resume

  Tests for workouts "Three rounds", "Stopped early", "Paused" and "Back from the background"; tests pass

## 2. Session screen

- [x] 2.1 The session header (sticky: name button with a rename sheet, live clock, Finish, ⋮ with Discard or Delete). Remove the name field and the footer. Check in the browser at 400 px that nothing is covered by the bottom navigation and that the clock counts seconds (workouts "Live time", "Finish from the header", "Rename")
- [x] 2.2 The set rows: done, planned and open rows with muted suggestions, a check to log, a tap on a done row to edit or delete, and errors per row. This replaces `NextSet` and the "Last time" line. Check in the browser workouts "One tap per set", "Changed value" and the four "Log sets" scenarios
- [x] 2.3 The add-exercise sheet with search, replacing the `Select`, and the type colours (a stripe on the cards, dots in the Workouts exercise list and in the sheet). `ExerciseSheet.tsx`: the timed type with the hold, rounds and switch fields. Check workouts "Search" and "Card stripe" in the browser

## 3. Timers and feedback

- [x] 3.1 `ui/workout-timers.ts` (a module store with `useSyncExternalStore`, mirrored to `localStorage`, cleared on finish, discard or removal) and `ui/feedback.ts` (tick, rest end, chime, vibration). Add the `VIBRATE` permission to `src-tauri/gen/android/app/src/main/AndroidManifest.xml`. Tests for the store's clearing rules (workouts "Finished session"); tests pass
- [x] 3.2 The rest bar: it starts on logging a non-timed set, offers −15, +15 (which save `rest_seconds`) and Skip, and plays sound and vibration at zero. Check in the browser workouts "Starts after a set", "Longer rest remembered", "Skip", "Time up" and "Other screen"
- [x] 3.3 The timed runner in the card: Start, Pause and Stop, the big phase, round and time, sounds at the phase changes, and logging the finished holds once each. Check "Three rounds" (shortened settings) and "Stopped early" in the browser
- [x] 3.4 `AndroidReminderRunner.tsx` and `domain/android-plan.ts`: add the timer alerts (`check: null`, the route to the session) and plan again when the timers change (design.md §4). Tests in `android-plan.test.ts` for notifications "Locked during rest", "Skipped" and "Stretching in the pocket"; tests pass
- [x] 3.5 Keep the screen on:
  - a `keep_screen_on` command in `RemindersPlugin.kt` (`FLAG_KEEP_SCREEN_ON` on the UI thread) and `src-tauri/src/reminders.rs`
  - `keepScreenOn(on)` in `src/platform/notify.ts` (Android command, browser Wake Lock, no-op elsewhere)
  - used by the running session screen

  `cargo check` in `src-tauri` passes

## 4. Docs

- [x] 4.1 Update docs/SPEC.md:
  - glossary: Exercise (the timed type)
  - §4: the `exercises` fields
  - §6: the workout session (the header, set rows, rest timer, timed run, screen on, add sheet, type colours, Android alerts)

## 5. Verification

- [x] 5.1 `npm run check` passes
- [x] 5.2 On an Android phone (`npm run android` or a release build):
  - a full session: one-tap sets, the rest bar and its sound and vibration
  - a timed stretch run with sounds
  - "Rest over" and phase notifications with the phone locked
  - the screen stays on in a session and turns off after leaving it
- [x] 5.3 Verify sync with the local server (`npm run server:dev`): a timed exercise with its settings and a stored rest time reach the other client; the timers do not
