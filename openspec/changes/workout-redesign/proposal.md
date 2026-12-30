# Proposal

## Why

The workout tracker works, but using it at the gym is still fiddly (feedback.md: "make workout tracker actually good to use"). These are the problems:
- **Logging:** sets are typed into small inputs with the phone keyboard.
- **Finding your place:** every exercise is a card in one long list.
- **No plan:** a workout is only a list of exercises, without targets or progression, so "last time" is the only guide.
- **Locked phone:** the "Rest over" alert does not vibrate and does not say what comes next.
- **No progress view:** there is no history per exercise and no summary at the end.

The redesign was agreed on mockups (canvas "Orbit workout redesign — mockups": the Screens page A1–D3 and the Complete flow page, steps 1–13). It treats bodyweight exercises as first-class throughout.

## What Changes

- **Session flow** (docs/SPEC.md §6 "Workout sessions", §6.6a):
  - A session opens on its exercise list. You can start anywhere: the plan's first exercise is highlighted, and "Start with <exercise>" is a shortcut.
  - Tapping an exercise opens a **focus view**: one exercise, large steppers, one big Done, the set strip, and "Up next".
  - When its target sets are done, the exercise shows a **done card** with "Next in plan" and "Choose another", plus "One more set".
  - On the list, done exercises are collapsed, the current one is expanded, and supersets are grouped.
- **Value sheet:** tapping a value opens Orbit's own keypad instead of the system keyboard. It has ±2.5/±5 buttons and "Same for all sets", and a picture that follows the exercise's new **equipment** setting:
  - Barbell: plates per side.
  - Dumbbells: two dumbbells whose discs grow with the weight.
  - Machine: a weight stack with the pin.
  - Other, or a positive bodyweight added weight: a playful comparison ("≈ 2.1 Labradors").
- **Workout plans:**
  - Each exercise in a workout can get targets: sets, a rep range, a last set to failure, and warm-up sets for strength.
  - A progression rule adds reps up to the top of the range, then adds weight. It works for strength, weighted bodyweight and assisted bodyweight.
  - Supersets: rest comes after the last exercise of the group.
  - Training days per workout.
- **Progression in the session:** values are prefilled from the rule ("Last time 4 × 8 at 60 kg — up to 62.5 kg"). They stay the same when not every set reached the top of the range.
- **Bodyweight:**
  - Reps-only logging with quick-pick rep buttons.
  - An optional **added weight** per set: positive for weighted, negative for assisted, carried over from last time.
  - Nothing that only makes sense with weights is shown for plain bodyweight: no plates, no one-rep-max estimate, no kg volume.
- **Locked-phone alerts** (extends notifications "Workout timer alerts on Android"):
  - The rest alert names the exercise, set and values, and vibrates through its own Workout channel.
  - An ongoing workout notification shows a live rest countdown with +15 s, Skip and Open.
  - Tapping either notification opens the session on that exercise.
- **Exercise history:** a new screen per exercise.
  - Strength: best set, estimated one-rep max, and its trend.
  - Bodyweight: best set and best session in reps.
  - Past sessions, with a badge where a session set a new best.
- **Finish and summary:**
  - Finishing names the exercises without sets, which are left out of the session, and offers adding exercises added during the session to the workout.
  - A summary shows time, sets, reps, **weight moved** (reps × kg, plus reps × positive added weight), new bests, and each exercise compared with last time.
- **Workouts home:**
  - "Next up" based on training days, with the plan and Start.
  - A this-week strip.
  - The other workouts.
  - Recent sessions with best badges.
  - Tapping an exercise opens its history.
- **Schema:**
  - New nullable JSON columns `plan` and `days` on `workouts`, and `plan` on `session_exercises`.
  - Nullable `equipment` and `bar_kg` on `exercises`.
  - A `warmup` flag on `session_sets`.
  - Bodyweight sets reuse `weight_kg` for the added weight.

This change is far larger than the config's limit (about 5 delta specs and 15 tasks). **It is kept as one change at the user's explicit request.** Its tasks are grouped into phases that can each be verified on their own.

Out of scope:
- Workouts on the desktop or in a wide window (phone only, as today).
- Syncing timers. They stay on the device.
- Body weight tracking. Plain bodyweight sets count no kg.
- Progression rules other than "reps, then weight", such as percentages or periodisation.
- Targets for endurance exercises. Timed exercises keep their rounds.
- Charts beyond one trend per exercise.
- Editing a plan from inside a running session, other than "Add to plan" when finishing.
- Notification actions other than +15 s, Skip and Open.

## Capabilities

### New Capabilities
- `workout-plans`: targets per exercise in a workout (sets, rep range, last set to failure, warm-ups), the progression rule and the suggestion it produces, supersets, and training days with "Next up".
- `exercise-history`: an exercise's history screen, best sets and estimated one-rep max, new-best detection, and the summary shown after finishing a session (weight moved and the comparison with last time).

### Modified Capabilities
- `workouts`:
  - The Workouts screen (Next up, the week strip, exercise rows open their history).
  - Exercises (equipment setting).
  - Start a session: it opens on the list and copies the targets.
  - Log sets: added weight for bodyweight, warm-up sets.
  - Set rows: value sheet and keypad.
  - Rest timer: supersets.
  - Finish a session: confirmation, leaving out exercises without sets, adding to the plan.
  - Last time: warm-ups excluded.
  - New: focus view, exercise done card, session list states, the equipment pictures in the value sheet.
- `notifications`:
  - "Workout timer alerts on Android": richer text, a Workout channel with vibration, tap opens the exercise.
  - New: an ongoing workout notification with the rest countdown and its actions.

## Impact

- **Schema:** `src/core/db/schema.ts`, one new migration in `drizzle/`, and the server migration (`npm run db:generate:server`). Only nullable columns and a defaulted flag are added, so old rows read as "no plan".
- **Domain:**
  - `src/features/workouts/domain/` gets new `plans.ts` (targets, progression, supersets, next-up), `history.ts` (estimated one-rep max, bests, weight moved, comparison) and `equipment.ts` (plates, dumbbell discs, weight stack, comparison).
  - `sessions.ts` gets added-weight validation and warm-up handling.
- **Data:** the workouts, sessions and exercises repositories, and a new history query.
- **UI:**
  - The session screen is split into the list and focus views.
  - New: value sheet, done card, finish sheet, summary screen, exercise history screen, and a plan editor in `WorkoutSheet.tsx`.
  - `WorkoutsScreen.tsx` gets the home layout.
  - New routes for the focus view, the summary and exercise history in `src/core/routing/routes.ts`.
  - `TrendChart` from stats is reused.
- **Android:**
  - Kotlin `Notifier.kt` (Workout channel, ongoing workout notification with a countdown and actions) and a receiver for the actions.
  - `RemindersPlugin.kt`, `src-tauri/src/reminders.rs` and `build.rs` get the new commands.
  - `src/platform/notify.ts`, and the Android plan in `src/features/notifications/`.
- **Docs:** docs/SPEC.md: the glossary (Exercise, Workout, Workout session), §4 data model, §6 Workout sessions and §6.6a.
- No new packages.
