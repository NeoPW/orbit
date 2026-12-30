# Tasks

## 1. Schema and data

- [x] 1.1 `src/core/db/schema.ts`: add `plan` and `days` (nullable JSON) to `workouts`, `plan` (nullable JSON) to `session_exercises`, `equipment` (nullable text enum) and `bar_kg` (nullable real) to `exercises`, and `warmup` (boolean integer, not null, default 0) to `session_sets`, with the `PlanEntry`/`Target` types (design.md §1). Run `npm run db:generate` and `npm run db:generate:server`. Verify both new SQL files contain only `ALTER TABLE … ADD COLUMN` statements and no applied migration changed (`git diff --stat drizzle/ server/`)
- [x] 1.2 `data/exercises-repository.ts` and `domain/workouts.ts`: save `equipment` for strength only and `bar_kg` for barbell only (5–50, default 20); null for other types. `ExerciseSheet.tsx`: the equipment choice (Barbell with bar weight, Dumbbells, Machine, Other). Tests for workouts "Barbell", "Dumbbells" and "Not for bodyweight" in `exercises-repository.test.ts`; `npx vitest run src/features/workouts/data` passes

## 2. Workout plans

- [x] 2.1 `domain/plans.ts`: target validation and formatting ("4 × 6–8", "3 × 8–12 · last to failure", "3 × 10+"), supersets as groups from `supersetNext`, and training-day formatting ("Mon · Thu"). Tests in `plans.test.ts` for workout-plans "Strength target", "Bodyweight target to failure", "No top", "Range the wrong way round", "Grouped" and "Two days"; tests pass
- [x] 2.2 `domain/plans.ts`: `suggest(target, lastWorkSets)` and `hint(...)` (design.md §2). Tests for all scenarios of workout-plans "Suggestion from progression" and "Progression hint"; tests pass
- [x] 2.3 `data/workouts-repository.ts`: read and write `plan` and `days` (drop entries of exercises not in `exercise_ids`), with the defaults (progression on, step 2.5). Tests for workout-plans "Default", "Smaller step" and "Two warm-ups"; tests pass
- [x] 2.4 `ui/WorkoutSheet.tsx`: the target editor per exercise (sets, rep range, last to failure, warm-ups for strength only, progression and step), "Superset with next", training-day buttons; no target for endurance or timed. Check in the browser at 400 px workout-plans "Not for timed exercises", "None for bodyweight" and that a saved plan reopens unchanged
- [x] 2.5 docs/SPEC.md: glossary "Workout" (targets, progression, supersets, training days), §4 `workouts` fields `plan` and `days`, §4 `exercises.equipment` and `bar_kg`

## 3. Logging sets

- [x] 3.1 `domain/sessions.ts`: bodyweight added weight (−200 to 200, 0 counts as none, stored in `weightKg`) in `validateSet`, `formatSet` ("11 reps at +10 kg", "10 reps at −15 kg") and `toInput`. Tests for workouts "Bodyweight set", "Weighted bodyweight set", "Assisted bodyweight set" and "Added weight out of range"; tests pass
- [x] 3.2 `domain/sessions.ts`: `setRows` with an optional target and suggestions (planned rows up to `target.sets`), warm-up rows (`warmupRows`, floor to 2.5), work-set filtering for last time, and per-exercise progress (`logged/planned`, done). Tests for workouts "Rows from the target", "Added weight carried over", "Two warm-ups", "Not a work set" (the count part), "Done collapsed" and "Header count", and exercise-history "Warm-ups ignored"; the existing `sessions.test.ts` cases still pass
- [x] 3.3 `domain/equipment.ts`: `platesPerSide`, `dumbbellDiscs`, `weightStack`, `comparison` (design.md §4). Tests for workouts "Plates", "Just the bar", an unreachable weight (21 kg on a 20 kg bar → none), "Pair" (the caption), "Pin", "Add-on", "Heavy stack", "Labradors", "Weighted dips", "Exactly one" and "Assisted"; tests pass
- [x] 3.4 `data/sessions-repository.ts`: `startSession` copies each exercise's `PlanEntry` into `session_exercises.plan`; `logSet` takes `warmup`; `getSession` returns plan and warm-up flags; `loadLastTimeRows` excludes warm-ups. Tests for workout-plans "Plan changed during a session" and for a logged warm-up being flagged; `npx vitest run src/features/workouts` passes

## 4. Session list and focus view

- [x] 4.1 `src/core/routing/routes.ts`: the `workout-exercise`, `workout-summary` and `exercise-history` routes, phone-only like `workout-session` (design.md §5). Tests in `routes.test.ts` for parsing the three paths and exercise-history "wide window → Home"; tests pass
- [x] 4.2 `ui/session-drafts.ts`: the in-memory draft store (`sessionExerciseId:row` → values) with `useSyncExternalStore`, and "Same for all sets". Test for workouts "Same for all sets" at the store level; tests pass
- [x] 4.3 `ui/ValueSheet.tsx`: large value, own keypad (decimal point for weights, minus for added weight), ±2.5/±5, "Same for all sets", OK. `SetRows.tsx` opens it instead of inline inputs. Check in the browser workouts "Type a weight" and "Assisted value"
- [x] 4.4 `ui/EquipmentPicture.tsx`: the barbell plates, the dumbbell pair, the weight stack with pin and add-on, and the comparison with lucide icons (design.md §4), shown in the value sheet by equipment; nothing for plain or assisted bodyweight. Check in the browser at 400 px one weight of each kind, and that the light and dark themes both read
- [x] 4.5 `ui/SessionList.tsx` (from `SessionScreen.tsx`): it opens on the list with the first exercise without sets highlighted and "Start with …"; done exercises collapsed, the current one expanded, superset groups together, the header "N of M sets". Check in the browser workouts "Start from a workout", "Any order", "Done collapsed" and "Bodyweight progress"
- [x] 4.6 `ui/FocusView.tsx`: name, target, hint, set strip, weight and reps steppers (2.5 kg and 1 rep steps), big Done, "Up next", the list button; the bodyweight variant (reps, quick-pick buttons, added weight on demand or when suggested, "to failure"). Check in the browser workouts "Strength set", "Steppers", "Back to the list", "Reps only", "Carried-over added weight" and "Assistance"
- [x] 4.7 `ui/FocusView.tsx`: the done card ("Next in plan", "Choose another", "One more set", Finish when everything is done) and superset flow (no rest inside a group, focus moves to the group's next exercise, back to the first after the group's last). `domain/plans.ts`: `nextInPlan` and `nextInGroup`, with tests for workout-plans "No rest inside the group" and "Rest after the group" and workouts "Next in plan" and "All done"; tests pass. Check "Bodyweight done" in the browser
- [x] 4.8 Rest timer: no rest for warm-ups or inside a superset group; `RestTimer` gains `next` and the alert text (design.md §6). Tests in `timers.test.ts` for the stored alert text and in the session-level helper for workouts "Not a work set" (no rest); tests pass. Check workouts "Bodyweight set" (rest timer) in the browser
- [x] 4.9 docs/SPEC.md §6 Workout sessions and §6.6a: the list, focus view, value sheet, equipment pictures, warm-ups, bodyweight added weight, supersets in a session

## 5. Finish, summary and history

- [x] 5.1 `domain/history.ts`: `e1rm`, `bestSet`, `isNewBest`, `weightMoved`, `compare`, `trend`. Tests for exercise-history "Eight reps", all scenarios of "Best set", "New best", "Weight moved" (including "Dumbbells count twice") and "Comparison with last time"; tests pass
- [x] 5.2 `data/history-repository.ts`: the finished work sets of an exercise; a session's exercises with their earlier sets; the new-best count per recent session. Tests with `openTestDatabase()` for exercise-history "Strength" and "Bodyweight" (History figures), "Listed" and "Two bests"; tests pass
- [x] 5.3 `data/sessions-repository.ts`: `finishSession(…, { addToPlan })` leaves out exercises without sets and appends ticked ones to the workout, in one batch (design.md §7). Tests for workouts "Exercises left out" and "Add to plan"; the existing finish tests still pass
- [x] 5.4 `ui/FinishSheet.tsx`: names the exercises without sets, "Add to plan" for exercises added during the session with sets, and Finish → summary. Check workouts "Summary follows" in the browser
- [x] 5.5 `ui/SessionSummary.tsx` (route `workout-summary`): time range, time, sets, reps, weight moved (left out when 0), new bests, per-exercise sets and comparison, the habit and log line, Edit and Done; Recent sessions open it. Check exercise-history "After finishing", "Bodyweight only" and workouts "Open a recent session" in the browser
- [x] 5.6 Move `TrendChart` to `src/core/ui/components/` with a generic label (stats keeps working: `npx vitest run src/features/stats` passes). `ui/ExerciseHistory.tsx` (route `exercise-history`): header with Edit, the figures per type, the trend with its switches (hidden under 2 sessions), the sessions list with "Best" badges opening their summary, the "No sets yet" state. Check exercise-history "Open", "Never done", "Strength" and "Bodyweight" (History trend) in the browser
- [x] 5.7 docs/SPEC.md: §6 Workout sessions (finish confirmation, summary, weight moved, bests, comparison), §6.6a exercise history

## 6. Workouts home

- [x] 6.1 `domain/plans.ts`: `nextUp(workouts, finishedSessions, today)` and `weekStrip(workouts, finishedSessions, today)`. Tests for workout-plans "Today", "Done today", "No training days" and "Mid-week"; tests pass
- [x] 6.2 `ui/WorkoutsScreen.tsx`: Next up (plan preview with targets and suggested weight, Start), This week, workout rows with days, exercise rows opening their history, recent sessions with the best badge. Check workout-plans "Bodyweight preview" and workouts "Edit an exercise", "Empty screen" and "Start buttons" in the browser
- [x] 6.3 docs/SPEC.md §6.6a: the Workouts screen layout (Next up, This week, exercise rows open their history)

## 7. Android alerts and ongoing notification

- [x] 7.1 `src/features/notifications/domain/android-plan.ts`: the rest alert uses the stored title, body and focus route, and `channel: 'workout'` on timer reminders; `src/platform/notify.ts` passes `channel`. Tests in `android-plan.test.ts` for notifications "Strength", "Bodyweight to failure" (alert text) and "Locked during rest" (channel); tests pass
- [x] 7.2 Kotlin: `ReminderStore`/`StoredReminder` carry `channel`; `Notifier.kt` adds the `workout` channel (alarm sound, vibration) and the `workout_ongoing` channel with `showWorkout` / `clearWorkout` (chronometer, countdown during rest, +15 s / Skip / Open actions). `RemindersPlugin.kt`, `src-tauri/src/reminders.rs` and `src-tauri/build.rs`: the `show_workout`, `clear_workout` and `take_workout_actions` commands. `cargo check` in `src-tauri` and `npm run android:build -- --target aarch64` pass
- [x] 7.3 Kotlin `WorkoutActionReceiver.kt` (registered in `AndroidManifest.xml`): patches or cancels the rest alarm, re-shows the ongoing notification, records the action and triggers the `workoutAction` plugin event (design.md §6). The Android build passes
- [x] 7.4 `src/platform/notify.ts` (`showWorkoutNotification`, `clearWorkoutNotification`, `onWorkoutAction`, no-ops off Android) and `src/features/notifications/ui/WorkoutNotificationRunner.tsx`: show or clear on session and timer changes; apply pending actions on the event, at start and on becoming visible (`adjustRest`, `setRest(null)`, `setRestSeconds`). Tests for applying actions to the timer store (notifications "More rest while locked", "Skip while locked" at store level); tests pass
- [ ] 7.5 On an Android phone: notifications "Locked during rest" (sound and vibration), "Strength" and "Tap" (opens the focus view on the right set), "Resting", "Finished", "More rest while locked" and "Skip while locked"
- [x] 7.6 docs/SPEC.md: §6 Workout sessions (Android alerts, the ongoing workout notification and its actions) and the notifications section

## 8. Verification

- [x] 8.1 `npm run check` passes
- [ ] 8.2 Desktop app (`npm run desktop`) and browser (`npm run dev`) in a wide window: the new workout addresses lead to Home and nothing else changed. Browser at 400 px: the complete flow (canvas "Complete flow", steps 1–13) end to end with a strength and a bodyweight exercise, including added weight and assistance
- [ ] 8.3 Android phone: the complete flow once at the gym pace (start → pick → log with the keypad → rest locked → back in → choose another → bodyweight with added weight → add exercise → finish → summary → history)
- [x] 8.4 Sync with the local server (`npm run server:dev`): a workout plan, training days, an equipment setting, a warm-up set and a set with added weight reach the other client; the timers and drafts do not
