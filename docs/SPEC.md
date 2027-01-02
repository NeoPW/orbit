# Orbit: Application Spec

A personal, local-first app for tracking work: projects, tasks, habits and the work done on them, and which goals that work serves, with focused work sessions and a weekly review, and, on the phone, workouts. Single user.

## 1. Goals and non-goals

**Goals**
- A desktop app first: the main place to plan, work and review is the PC, and it works fully offline. All data lives on the device first.
- The same app also runs in a browser, for using it on another computer.
- An Android app to look at tasks, track time and track workouts (exercises and workouts, with sessions to follow).
- Syncs between the desktop, the browser and the phone through a small server of its own.
- See at a glance what to do today, in the order the user chose, and start focused work on it in one step.
- See at a glance which goals your projects and work serve.
- Get back into any project quickly via its next steps.
- Weekly review: see the week's work, then update projects and goals in one place, score the week and plan the next.
- Notifications for habits, deadlines, the end of a focus session and the weekly review.
- Pleasant to use: a clear visual hierarchy, little text noise, and few clicks for daily actions (see §6.7).

**Non-goals (for now)**
- Multi-user, sharing, collaboration.
- A cap on the number of active projects (explicitly not wanted).
- Rich text, file attachments, calendar integration.
- Windows and macOS builds.

## 2. Tech stack

| Concern | Choice |
|---|---|
| Desktop app | Tauri 2 (Rust shell, system webview). Linux packages: `.deb` and AppImage. Development runs as "Orbit Dev" with their own data |
| Frontend | React + TypeScript, built with Vite. The same frontend is the browser build |
| Local database | SQLite with Drizzle: the Tauri SQL plugin on the desktop, SQLite WASM in OPFS in the browser |
| Sync server | Cloudflare Worker + D1 (SQLite), free plan. The Worker also serves the browser build |
| Login | One long secret token per device, entered once; no accounts. Cloudflare Access can be put in front of the browser build later |
| Sync | Custom, last-write-wins per row (see §7) |
| Notifications | Desktop notifications from the Tauri app while it runs (§8) |
| Android | An app for tasks, time tracking and workouts: the same Tauri app and frontend built for Android (Tauri mobile), with native SQLite in the app's storage; native Kotlin only where Android needs it (notifications, later a widget and a quick-settings tile) |
| Quality | Strict TypeScript, ESLint, Vitest (`npm run check`) |

The app must be fully usable with no sync server configured. Sync is an add-on, but it is what connects the desktop, the browser and the phone: until sync exists, each has its own local data.

Desktop-only features (native SQLite, tray, global hotkey, notifications) are reached through one platform layer; the browser build works without them. Only one desktop Orbit runs at a time: starting it again shows the running window. Fonts and images are bundled, never loaded from the network.

## 3. Core concepts

- **Goal:** what you are working toward, time-boxed (e.g. a quarter). Its progress is tracked by its measures, and projects, tasks and habits can serve it.
- **Measure:** a way to track a goal's progress, belonging to exactly one goal: a number with a target ("Run 100 km"), a yes/no ("Get the certificate") or the check-ins of a habit. A goal can have several measures; they live on the goal's page and are updated there or in the weekly review.
- **Project:** a body of work, optionally serving one goal. Has an optional deadline, a status and any number of **next steps**.
- **Task:** a concrete to-do with its own page, a small project of its own. It can stand alone or be assigned to exactly one project or goal, has an optional deadline and notes, and work can be logged on it. Tasks of a project can be marked as its next steps; tasks are not only next steps.
- **Habit:** a recurring task belonging to a project, a goal, both or neither, with a schedule. Checking it off logs work automatically. A measure can count a habit's check-ins.
- **Exercise:** something you train, of a type: strength (sets of reps and weight), bodyweight (sets of reps), endurance (distance and duration, with a distance unit of km or m) or timed (sets of a duration, run as hold × rounds with a switch between holds, for stretching). Workouts are a phone feature.
- **Workout:** a named, ordered list of exercises with an optional project, goal and habit; the starting point of a workout session. It is also a plan: each strength or bodyweight exercise can have a **target** (1–10 sets, a rep range with a bottom and an optional top, a last set to failure, and for strength 1–3 warm-up sets) with **progression** (on by default, step 2.5 kg): consecutive exercises can be linked into a **superset**, and the workout can have **training days**.
- **Workout session:** doing a workout on the phone: started from a workout or empty, with the sets logged per exercise. At most one runs at a time; finishing it logs its whole length as work and checks its habit.
- **Log entry:** a record of work done (when, optionally how long, what, for which project, goal or task).
- **Timer / focus session:** a stopwatch for work on a project, task or habit that can be paused and resumed, optionally with a time limit. At most one exists at a time, also across devices. Each stretch of work is logged as a log entry when it is paused or completed.
- **Weekly note:** a short "where does this stand" note on a project or goal for one week, written in the weekly review. Together they form the project's or goal's history.
- **Daily note:** one free note per local calendar day, written on Home. Plain text with outline help and a formatted view.
- **Weekly review:** a per-week record with a score, a reflection and a plan for next week.

Projects belong to an **area** (e.g. Job, Personal, Sport, Uni), a user-defined list.

## 4. Data model

All synced tables share these columns:
- `id` UUID (generated on the client)
- `created_at`, `updated_at` (UTC timestamps)
- `deleted_at` nullable (soft delete; needed for sync)

The server stores the same tables with the same columns, plus a server-set change number (`server_seq`) used to find changes since the last pull (§7).

### Area
- `name`, `sort_order`
- `color`: an item colour (§6.7); a new area gets the farthest colour from the other areas (older areas keep their `#RRGGBB`)

### Goal
- `title`, `description`
- `start_date`, `end_date`
- `status`: `active | completed | archived`
- `sort_order`
- `color` nullable: an item colour (§6.7); a new goal gets the farthest colour from the active goals. Older goals may hold a palette slot or `#RRGGBB`; a goal without a colour shows the palette slot of its position by `sort_order`

### Measure
- `goal_id`
- `title`, `description`
- `measure_type`: `numeric | boolean | habit`
- `start_value`, `target_value`, `current_value`, `unit` (for numeric)
- `step` (for numeric): the amount the − / + buttons change `current_value` by, default 1
- `habit_id` nullable (for habit measures; progress = check-ins counted against target)
- `sort_order`

### Project
- `title`, `description`
- `area_id` nullable
- `goal_id` nullable
- `status`: `active | backlog | paused | completed`
- `importance`: deprecated and unused (kept in the database so older builds can still sync it)
- `deadline` nullable
- `color` nullable: an item colour (§6.7); a new project gets the farthest colour from the active projects. Older projects may hold a palette slot (`pc0`…`pc7`), and a project without a colour shows a slot derived from its id
- `completed_at` nullable (set when the status becomes `completed`, cleared when it changes away from it)

A project's next steps are its tasks with `is_next_step` set (see Task); the project itself stores no next step.

### Task
- `project_id` nullable, `goal_id` nullable: at most one of them is set (a task without either is standalone)
- `title`, `notes`
- `due_date` nullable (the task's deadline)
- `importance` nullable: deprecated and unused (kept in the database so older builds can still sync it)
- `is_next_step`: bool, default false; only meaningful for a task of a project. A project can have several next steps. The flag lives on the task so that marking next steps on two devices before they sync keeps both.
- `status`: `open | done`
- `completed_at` nullable
- `sort_order` nullable real: the task's manual position in its project's open task list; null until the user reorders that list (see §6.2). A move writes only the moved task, with a position halfway between its new neighbours; the first move numbers the project's open tasks 0, 1, 2 …. It is cleared when the task is assigned elsewhere.
- `home_position` nullable real: the task's manual position in Home's To do list (§6.1); null until To do is reordered. Same write rule as `sort_order`, independent of it.

### Habit
- `title`
- `project_id` nullable, `goal_id` nullable (either, both or neither)
- `schedule_type`: `daily | weekdays | times_per_week`
- `weekdays`: set of weekdays (for `weekdays`)
- `times_per_week`: integer (for `times_per_week`)
- `reminder_time` nullable (local time of day)
- `duration_minutes` nullable: whole minutes from 1 to 1440; a focus session for the habit starts with it as its time limit
- `active`: bool

### HabitCheck
- `habit_id`, `date` (local calendar date)
- `log_entry_id`
- Unique per (`habit_id`, `date`)

### LogEntry
- `project_id` nullable, `goal_id` nullable, `task_id` nullable, `habit_id` nullable (the habit a focus session or a check belongs to)
- `occurred_at`
- `duration_minutes` nullable
- `note`
- `source`: `manual | habit | task | timer | workout`

### Timer
- `project_id` nullable, `task_id` nullable, `habit_id` nullable: exactly one of them is set
- `started_at` (UTC): the start of the current stretch (resuming sets it again)
- `planned_minutes` nullable: the session's time limit in worked minutes (set in focus mode); null for no limit
- `paused_at` nullable: set while the session is paused
- `worked_seconds`: the exact time of the earlier stretches of the session in seconds, not their rounded entries (default 0)
- `last_entry_id` nullable: the log entry of the last logged stretch
- There is at most one row: it has a fixed ID, so starting a session on two devices gives one record (the later start wins). Completing, ending or discarding soft-deletes it.

### Note
- `target_type`: `project | goal`
- `target_id`
- `week_start` (Monday, local date)
- `note` (text)
- One note per target and week: the ID is derived from (`target_type`, `target_id`, `week_start`), so the same note written on two devices is one record.

### DailyNote
- `date` (local date)
- `note` (text)
- One note per day: the ID is derived from the date, so the same day written on two devices is one record.

### WeeklyReview
- `week_start` (Monday, local date), unique
- `score`: integer 1–10
- `reflection` (text)
- `plan_next_week` (text)
- `completed_at` nullable (a review without it is a draft)

### MeasureChange
- `measure_id`, `from_value` (nullable), `to_value`; `created_at` is the time of the change.
- One row per change of a numeric measure's value or a yes/no measure's achieved state (not for creating a measure, saving the same value, or changing the type). Insert-only; it gives the value of a measure at any moment since the history began.

### ReviewMeasureSnapshot
- `weekly_review_id`, `measure_id`
- `progress` (0–1, the measure's progress when the review was saved)

### Exercise
- `name` (required; unique ignoring case among the exercises that are not deleted, checked when saving, not by the database)
- `kind`: `strength | bodyweight | endurance | timed`
- `distance_unit` nullable: `km | m`, set (default km) for `endurance` only
- `rest_seconds` nullable: the rest after a set (default 90, kept within 15 s and 10 min); changed by the rest bar's −15/+15
- `hold_seconds`, `rounds`, `switch_seconds` nullable: a `timed` exercise's run (defaults 30, 3 and 10)
- `equipment` nullable: `barbell | dumbbell | machine`, for `strength` only (null is other equipment). With dumbbells a set's weight is that of one dumbbell.
- `bar_kg` nullable: a barbell's bar weight (default 20, 5–50)

### Workout
- `name` (required)
- `exercise_ids`: JSON array of exercise ids in the workout's order (at least one when saving)
- `plan` nullable: JSON by exercise id of `{ target, supersetNext }`, `target` being `{ sets, repMin, repMax (null: no top), toFailure, warmups, progression, stepKg }` or null; entries of exercises not in `exercise_ids` are ignored
- `days` nullable: JSON array of training weekdays (1 = Monday … 7 = Sunday)
- `project_id` nullable, `goal_id` nullable, `habit_id` nullable. A link to an item that no longer exists counts as no link.

### WorkoutSession
- `workout_id` nullable (the workout it started from), `name`
- `started_at`, `ended_at` nullable (UTC; null while it runs)
- `project_id`, `goal_id`, `habit_id` nullable: copied from the workout's links (that still exist) at start
- `log_entry_id` nullable: the entry written when it was finished

### SessionExercise
- `session_id`, `exercise_id`, `position` (order in the session; gaps allowed)
- `plan` nullable: the workout's plan entry of the exercise, copied at start (later changes of the workout do not change it)

### SessionSet
- `session_exercise_id`, `position`
- `reps` nullable (strength, bodyweight), `weight_kg` nullable (strength: the weight; bodyweight: the added weight, negative for assistance, null for none), `distance` nullable (endurance, in the exercise's unit), `duration_seconds` nullable (endurance)
- `warmup` (default false): a warm-up set, not counted as work

### Settings (local only, not synced)
- Reminders on/off (default on), default reminder time (default 08:00; used by habits without own time and by deadline reminders), deadline lead time (default 7 days, 1–30), weekly review day and time (default Sunday 18:00), weekly hour target (whole hours 1–168, default none).
- Sync server address and the device's token; sync bookkeeping (watermarks, last sync).
- Stored in a local-only key-value table, never synced.

## 5. Derived logic

### Effective deadline
- Goal: its `end_date`. An active goal past its end date is overdue.
- Project: `project.deadline ?? end_date of its goal ?? none`
- Task: its own `due_date` only; a task does not inherit deadlines from its project or goal for display. 

### Order of Home's To do
- Until the user reorders To do, its tasks are listed by time added (oldest first). Due dates do not change the order.
- After a reorder, tasks with a `home_position` come first, by position, and the others after them, by time added; new tasks and newly marked next steps therefore go to the end.
- Projects (Home and Plan) are ordered by effective deadline (earliest first, none last), then time added (oldest first).

### Habits
- A habit is "due today" if:
  - `daily`: always
  - `weekdays`: today is in `weekdays`
  - `times_per_week`: this week's check-ins < `times_per_week` (Monday-based week)
- Checking a habit creates a `HabitCheck` and a `LogEntry` (`source = habit`, linked to the habit's project or goal). Unchecking removes both. Besides today, a habit can be checked or unchecked for yesterday (not older days) from its sheet (§6.3); that entry is placed yesterday at the habit's reminder time, else at 12:00, and the check counts for streaks and weekly targets like any other.
- **Streaks:** a habit has a current and a best streak. For `daily` and `weekdays` habits it counts consecutive due days that were checked (days not due are skipped and checks on them ignored; days before the habit was created are not counted); for `times_per_week` it counts consecutive weeks that reached the target. Today, or the current week, still open does not break the current streak.

### Progress
- Measure:
  - `numeric`: `(current - start) / (target - start)`, clamped to 0–1
  - `boolean`: 0 or 1
  - `habit`: check-ins of the linked habit since the goal's start date, divided by `target_value`
- Goal: the average progress of its measures. A goal without measures has no progress; it is shown without a percentage.

### Next steps
- Any open task of a project can be marked or unmarked as a next step; a project can have several.
- Completing a next-step task while the project has other open next steps completes it without a prompt.
- Completing the project's **last** open next step prompts: "What's the next step?": create a new task, pick one or more existing open tasks, or skip (no next step). Cancelling the prompt leaves the task open. When the project has other open tasks the prompt opens on them with the first highlighted (the arrows move, up from the first goes to the new-task field, typing goes to the field); Enter or a click on a task picks it and completes at once, Ctrl+Enter, Ctrl+click or the task's checkbox select several first.

### Timer and focus
- Starting a session while another exists logs the other one's running stretch (a paused one just ends). A session starts without a time limit, except a session for a habit with a duration, which starts with that duration as its limit (changeable and removable in focus mode).
- **Pause** logs the stretch since the last start or resume as a `LogEntry` (`source = timer`, `occurred_at` = the stretch's start, whole minutes, at least 1, linked to the project, or to the task and its project or goal, or to the habit and its project or goal), without a dialog, and leaves the session paused. **Resume** starts a new stretch. The session may be left (focus mode closed, app closed) while running or paused.
- **Complete** asks "What did you get done?"; a running stretch is logged with the answer as its note, for a paused session a non-empty answer is set on the last logged stretch. It then ends the session: a task is marked done, for a habit that is not yet checked today the dialog offers "Mark as done today" (on by default), which checks the habit, and a project is left as it is. When the completed task was its project's last next step, the next-step prompt follows.
- **End** stops without completing: a running stretch is logged without a note, a paused session just ends, and the task stays open (a habit stays unchecked). No dialog; "Work logged" or "Session ended" is shown, and Home's focus panel is empty again.
- **Discard** (top right of focus mode) drops only the running stretch and ends the session; stretches logged by pausing stay. A paused session is discarded without a confirmation.
- With a time limit (worked minutes, set in focus mode: 15, 30, 45, 60, 90, custom or none), reaching it while running is marked by a desktop notification and a sound; the timer keeps counting into overtime and does not pause automatically.
- The worked time is `worked_seconds` plus the time since `started_at` while running (exact to the second, while each entry is whole minutes), so the timer keeps running while the app is closed.

### Work per goal
- Work on a goal is every log entry linked to the goal itself, to one of its projects, or to a task of the goal or of one of its projects. Work is counted per entry and by total duration.
- A project's work counts for the goal it serves now, also for weeks before it was linked.

### Workout sessions
- **Start:** from a workout (its name, exercises in order and links) or empty ("Workout", no links); not while another session runs.
- **Screen:** a header that stays at the top with the name (tap to rename), the running time counting seconds, the logged and planned work sets ("4 of 16 sets"; sets of an exercise without a plan count as planned once logged), Finish and a menu with Discard. The phone's screen stays on while a running session is open.
- **Exercise list:** a session opens on its exercises, each with a stripe in its type's colour (strength, bodyweight, endurance and timed each have one), its target or last time and its progress (logged / planned work sets: the target's, else a timed exercise's rounds, else last time's count). The first exercise without sets is highlighted with a "Start with …" button. A done exercise is collapsed with a check and its sets; the one logged most recently (while not done) is expanded with its set rows; supersets are grouped. Tapping an exercise opens it in the focus view, in any order. "Add exercise" opens a sheet with a search.
- **Focus view:** one exercise large: its type, target, rest and progression hint, a strip with one cell per set (done cells open the set), large −/+ steppers (2.5 kg, 1 rep) for the current set's suggested values, a big **Done**, "Up next" and a button back to the list. Bodyweight exercises show the reps with quick-pick buttons, and an added weight (negative for assistance) only when suggested or after "Add weight or assistance"; the last set of a target to failure is labelled "to failure".
- **Exercise done:** once the planned sets are logged the focus view shows the sets, the change against last time, "Next in plan" (the next one not done; "Finish" when all are), "Choose another" and "One more set".
- **Value sheet:** tapping a value opens Orbit's own keypad (decimal point for weights and distances, minus for added weight, colon for times), ±2.5 / ±5 kg and "Same for all sets". A weight also gets a picture by the exercise's equipment: barbell plates per side (25 to 1.25 kg; "Just the bar"; none if the plates cannot make it), a pair of dumbbells, a machine's 16-plate stack with the pin (5 kg plates, 10 kg above 80 kg, add-on for a remainder), or for other equipment and positive added weight a playful comparison ("≈ 2.1 Labradors").
- **Last time** for an exercise: its work sets (not warm-ups) in the most recently started finished session (other than this one) that has work sets for it, in any workout, shown with that session's date.
- **Set rows:** each exercise lists its sets as rows (number, last time's set at that position, the values, a check): warm-up rows first (W1…), logged sets as done (tap to edit or delete), then planned rows (up to the target's sets, else last time's further sets), then always one open row. A planned row suggests progression's values, else last time's set at its position; the open row this session's last work set, else last time's last set; suggestions look muted until changed, and the check logs the shown values with one tap.
- **Progression:** with a target, progression on and last time: if last time had at least the target's sets, all at or above the top of the range, the next weight is last time's first weight plus the step at the bottom of the range; otherwise the same weight with one more rep per set (at most the top; without a top it only adds reps). Bodyweight progresses its added weight (assistance shrinks toward none). A hint line says what to aim for.
- **Warm-ups:** a strength target's warm-up rows suggest the bottom of the range at 50 % (one), 50/75 % (two) or 40/60/80 % (three) of the first work weight, rounded down to 2.5 kg. They count neither as work nor toward the plan and start no rest.
- **Sets:** strength = reps (whole, ≥ 1) and weight in kg (≥ 0); bodyweight = reps and optionally an added weight from −200 to 200 kg (negative: assistance); endurance = distance (> 0, the exercise's unit) and a time as `m:ss` or `h:mm:ss`, with the pace per km (km) or per 100 m (m); timed = a time as seconds or `m:ss`.
- **Rest timer:** logging a work set of a non-timed exercise starts its rest countdown in a bar above the bottom navigation (−15 s, +15 s, Skip; a change is kept as the exercise's rest). At zero: a sound and a vibration.
- **Supersets:** a set of a superset exercise that is not the group's last starts no rest and goes on to the next one in the focus view; after the last one the rest starts and the focus view goes back to the first.
- **Timed run:** a timed exercise's Start runs hold, switch, hold … (Pause, Stop), showing the phase, round and time left large, with a sound and vibration at each change and a chime at the end; each finished hold is logged as a set.
- **Timers** (rest and run) belong to the device, are not synced, are computed from their start (so they are right after the app was in the background) and stop when the session is finished or discarded. On Android their end and phase changes are also scheduled as system notifications while the app is hidden (locked or in the background), on a Workout channel with sound and vibration. The rest alert says what comes next ("Rest over — Bench press, set 4", "8 × 62.5 kg · last time 8 × 60 kg", or "to failure · …") and opens that exercise in the focus view.
- **Finish:** a confirmation names the exercises without sets (left out of the session; the workout keeps them) and offers adding the exercises added during the session (with sets) to the workout, without a target. It then sets the end and writes one log entry (`source = workout`): it starts at the session's start, lasts its length in whole minutes (rounded, at least 1), has the session's name as note and its project and goal; then the session's habit is checked for today, and the summary opens. **Discard** removes a running session without an entry.
- **Summary** (`/workouts/sessions/<id>/summary`; also opened from Recent sessions): date and times, time, sets, reps and **weight moved** (reps × kg over strength sets, twice for dumbbells, plus reps × positive added weight; warm-ups count; left out when 0), new bests, and each exercise with its sets and its change against the session before (heaviest weight, else reps, else "same"), plus the habit and logged time. **Edit** opens the session, **Done** the Workouts screen.
- **Bests:** warm-ups never count. Estimated one-rep max (strength only) is weight × (1 + reps ÷ 30), the weight itself for 1 rep. The best set is the highest estimate (strength) or the most reps, then the most added weight (bodyweight). A session sets a **new best** when a set beats all earlier sessions: a higher estimate, or no earlier set with at least as many reps and as much added weight; never the first time.
- **A finished session** can be edited (name, exercises, sets, start and end; the end after the start), which updates its entry, or deleted with its entry (a habit check stays). Workout entries are not deleted from log entry lists.
- An exercise's type and unit are fixed once it has sets.

### Weeks
- The **current week** is the Monday–Sunday week containing today; **last week** is the one before.
- The **review week** (for the weekly review) is on Sunday the current week, on any other day last week.
- A week's summary is computed from the stored log entries, habit checks, completed tasks and completed projects, so it stays available for every past week. Habit adherence uses the habits' current schedules.
- **Goal progress in a week:** a past week shows the progress saved with its completed review; a week without a completed review (the current week, or last week before it is reviewed) shows the current progress.
- **Change in a week:** the value of each measure at the start of the week (Monday 00:00) and at its end (now, for the current week), from the `measure_changes` history; a habit measure counts its check-ins by date. A goal's change is the difference of its progress between those two moments, in percentage points. A change made before the history began is not known and shows no change.
- **Time in a week:** the sum of the week's log entry durations. An entry belongs to a project directly, through its task or through its habit, to an area through its project, and to a goal as in "Work per goal". The daily average divides by the days up to today in the current week, else by 7. The 4-week average of a week is the mean of that week and the 3 before it, leaving out weeks before the week of first use (see §6.5a).

### Completing tasks and projects
- Marking a task done always creates a `LogEntry` (`source = task`, the task title as note, linked to the task and to its project or goal). An Undo right after completing reopens the task and removes the entry.
- A done task can be reopened from its task page; its log entries stay.
- Setting a project's status to `completed` sets its `completed_at`; that is the week it counts as finished in.

## 6. Screens

Four main destinations: **Home**, **Plan**, **Review** and **Stats**, plus **Settings**. At 640 px and wider they sit in a **dock**: an upright column of icons at the left edge, each with its name and shortcut as a tooltip. Below the destinations it has **Search** (the command palette), **New** (task, project, goal, habit, log work) and the focus session on every screen: its time in the project's colour (a click opens focus mode), overtime and time limit, Pause or Resume, Complete and End. Without a session, and next to a paused one, a button opens a **launcher** beside the dock with the first 4 To do tasks and the field "What are you working on?". The phone has a bottom navigation (§6.7). Each has its own path (`/home`, `/plan`, `/review`, `/stats`, `/settings`), so reload, back and forward work; `/` and unknown paths open Home. Forms open in a side sheet on the right (full width below 600 px).

### 6.1 Home (today)
On the desktop Home is one day: the date with New task and Log work, the **day line** over the full width, and below it up to three columns, fewer in a narrower window: the Now card with Today's note, To do, and a side column with the habits and the active projects. Done today is at the end. The phone has one column without day line, Now card and projects (§6.8).

**Sections:**
1. **Now card:** one answer to "what now?". With a focus session it shows the session; otherwise the first To do task with its project or goal, notes and deadline, **Start focus**, **Complete** and **Not now** (moves it to the end of To do, with Undo), and the focus panel's field below. Without tasks it is the field alone.
2. **Focus panel:** a text field "What are you working on?" that suggests matching open tasks and active habits (with their project colour and name), then matching active projects (marked "Project"; picking one, or typing a project's exact name, focuses on the project) while typing (Tab accepts the highlighted or first suggestion), and Start (no length is chosen; sessions start without a time limit, or with the habit's duration for a habit that has one). Text that is not an existing task creates one when starting: `title # project` puts the new task in that project (after `#` the active projects are suggested; a prefix is enough when it is unique), without `#` it is a standalone task, and `# project` alone starts on the project itself. An unknown project name shows an error and disables Start. While a session runs, the panel shows what it runs for, the worked time counting live (with the time limit and overtime if set), **Pause**, **Complete**, **End**, and a button to enter focus mode again. While it is paused, the panel shows it compactly (marked Paused, with **Resume**, **Complete**, **End** and focus mode) above the field and Start, so something else can be started; that ends the paused session (its time stays logged, its task stays open). On Home, `P` pauses a running session, `R` resumes a paused one, `C` opens the Complete dialog of the session and `E` ends it.
3. **Today's note:** under the Now card, on the phone under the focus panel: the daily note of today (§4), saved as it is typed. While it is not focused it shows formatted (headings `#`–`###`, bullets, `- [ ]` checkboxes that can be ticked, bold, italic, code); clicking it or `N` edits the text. In the text, Enter continues a bullet or checkbox line (on an empty one it ends the list) and Tab / Shift+Tab indent and outdent list lines. Earlier days' notes are kept but not shown yet.
4. **Habits due today:** a checklist in the side column, labeled with their project or goal; clicking a habit checks or unchecks it, and its small start button starts a focus session on the habit (a habit is like a recurring task: it can be focused on and its time is logged on it). Habits are not ranked with tasks.
5. **To do:** the open next-step tasks of active projects and the open tasks outside projects (standalone or assigned to a goal), in the To do order (§5). The task of the Now card stays in the list, marked "Now". Each row shows a drag handle, a checkbox, the title, its project or goal and a deadline badge; a row can be started as a focus session directly. Rows are reordered by dragging the handle or with `Alt+↑` / `Alt+↓` on the focused handle; the order is kept and synced. Clicking a row opens the task in the task popup (§6.3). Below the list, a small toggle on the right (a chevron and a number) and below it the other open tasks of active projects (not next steps), grouped by project in the order of the active projects and each project's task order; they are listed whenever Home opens, and the toggle or `A` hides and shows them. Their handles move them within their project (changing the project's task order). Tasks can be dragged between the two lists: a task dropped into To do becomes a next step at that place, and a next step dropped below the toggle is no longer one and goes to that place in its own project's group (to the top of it when dropped elsewhere; tasks outside projects stay in To do). `Alt+↑` on the first task of a project group and `Alt+↓` on the last To do task do the same with the keyboard. On the desktop Home works from the keyboard: `J`/`K` or the up and down arrows move a highlight through the To do list (wrapping around at both ends), the left and right arrows through the habits due today, `1`–`9` highlight the 1st–9th task and `Shift+1`–`Shift+9` the 1st–9th habit; `Space` starts focus on the highlighted task or habit, `X` completes the task or checks the habit, `Enter` opens the task popup or checks the habit.
6. **Done today:** the tasks completed today, newest first, each with a checked checkbox (unchecking reopens it), its title, project chip and completion time; hidden while nothing was completed today.

**Day line and active projects:**
1. **Day line** (on the phone and in the week summary a vertical timeline, §6.5, §6.8): the work already logged today, plotted from left to right as blocks on an hour axis (06:00–22:00, extended for earlier or later work), colored like their project and labeled with the task, project or goal. A timer or workout entry starts at its time, any other entry ends at its time (the work was done before it was logged); entries without a duration (a completed task, a habit check) are small ticks on the line (a habit check with a check mark; on the vertical timeline dots at the left edge), without text (details on hover), so only focus sessions and tracked time are blocks; a block shows its title, on the vertical timeline also its time range and project when it is high enough; a running focus session is a striped block growing to the current time (a paused one has none); timer blocks of the same task, habit or project with at most 10 minutes between them are drawn as one block from the first start to the last end, counting only the worked minutes; overlapping blocks sit beside each other; a line marks now. A workout block is labelled with the session's name and opens a read-only summary of the session (exercises and sets); clicking any other block or dot opens an **entry editor** (start, end, note, Delete, and a link to its task, project or goal; full screen on the phone), after first choosing the stretch for a merged timer block; editing never moves an entry to another day or target. A running focus session without logged stretches opens its task, project or goal. A running workout session is not shown. Dragging with the mouse over a free part of the day line, up to now, marks a range in steps of 5 minutes and opens Log work with its start and end. Only for work already done, no planning.
2. The active projects as short entries, ordered by deadline, then time added (§5), each with its title, deadline and number of open tasks. Clicking one opens its page.

Also on Home: **New task** (title, optional deadline and assignment; saving a plain task takes a title and Enter; typing `#` in the title suggests the active projects, as the focus panel does, so `Draft intro # chap` creates "Draft intro" in that project) and **Log work** (record work done without a timer: start and end, the day and a note, then the project or task: each active project with its open tasks below it, then the tasks outside projects, recently used first; the end is the current time until it is changed and the length follows from both; with one time only, or none, the entry has no duration; an end earlier than the start is work over midnight, up to 12 hours; the day is today or any earlier one).

**Focus mode:** starting a focus session opens a full-window view showing only the task, habit or project, its notes and a large timer (with the time limit and overtime, if set), a "Time limit" menu, **Pause** or **Resume**, **Complete** and **End**, with **Discard** in the top-right corner. Pause and Resume have no dialog; Complete and End follow §5 (Timer and focus). Leaving focus mode keeps the session as it is. Keys: `Space` pause/resume, `Enter` complete (Enter in the dialog confirms), `E` end, `Esc` leave, `Delete` discard, `L` the time limit menu, `+`/`−` the limit 5 minutes longer or shorter.

### 6.2 Project detail
- A header with title, status chip, area chip and deadline badge (marked when taken from the goal), then description and the goal it serves (clicking it opens the goal page).
- **Next steps** (marked in the task list instead of being shown twice) and the open tasks; add, complete and delete tasks, mark and unmark next steps; clicking a task opens the task popup. Open tasks are ordered by time added until the user reorders them: each row has a handle to drag (or `Alt+↑` / `Alt+↓` on the focused handle), within its group (the next steps stay on top of the other tasks). After a move the list follows the user's order, new tasks come after the ordered ones, and "Reset order" returns to time-added order.
- **Weekly notes:** the project's notes, newest week first.
- Habits belonging to this project.
- Log entries for this project (most recent first), with the total time worked on it (including its tasks and habits) in the section header.
- Status: changed through the status chip in the header, which offers the other statuses (active, paused, backlog, completed).

### 6.3 Task page and popup
A task opens in a **popup** centred over the current screen (on the phone it opens its own screen instead, §6.8) wherever it is clicked in a list: Home (To do, Done today, the Now card), the project, goal and Plan pages, the review (projects step and completed tasks) and the entry editor of the day timelines. The popup shows the content below plus **Open page**, which opens the task page at its own address (also reached from the command palette and by address). `Esc`, the close button and a click beside the popup close it; the edit sheet or a confirmation opened from it closes first on `Esc`; any navigation (the assigned project or goal, Open page, the dock) closes it; deleting the task closes it.

- Title, notes, deadline, status and what the task is assigned to (project or goal, clicking it opens that item), or "Standalone".
- Marked when it is one of its project's next steps.
- Actions: complete (with Undo), reopen a done task, edit, delete, log work, start a focus session, and "Mark as next step" / "Remove from next steps" for a project's task.
- Log entries for this task (most recent first), with the total time worked on it in the section header.

### 6.4 Plan
Designed for desktop widths, with two views and a **New** menu in the header. Plan opens with the Roadmap; the view, zoom and selection are kept while the app runs.

**Roadmap:** a calendar with a line for today and a lane per active goal. The goal's bar runs from its start to its end date and is filled by its progress; beside its title stand the progress and its **pace**, the progress compared with the time gone ("62 % · 20 days ahead", "On pace" within 3 percentage points, "Time is up"). When it is behind, the missing part is marked. Below it are its active projects as thin bars from the day they were added to their deadline (marked when it is the goal's; overdue days in red), and due tasks as marks, joined with a number when they are close. Projects without a goal and other dated tasks have lanes of their own; what has no date is in a **No date** tray below. Zoom levels are month, quarter and year; Earlier, Later, Today and dragging move the calendar. Clicking a goal or project shows it in an **inspector** beside the calendar (pace, dates, measures, projects, open tasks; add and edit from there), a double click opens its page; clicking a task opens its popup. It shows dates, it does not change them by dragging.

**List:** one page with sections (Goals, Projects without a goal, Backlog, Habits, Areas, Archive) and an index to jump to one; goals and projects open as their own pages. What it contains:
- **Goals:** each active goal with its color, title, progress, date range with a deadline badge for its end date, its measures with progress bars, the **active** projects serving it and its open tasks.
- Active projects without a goal, and active projects whose goal is not active (showing the goal's title), in their own section.
- **Backlog:** all projects with status `backlog` or `paused`, filterable by area. Activating one makes it active.
- **Archive** of completed goals and projects.
- **Habits** (each with its total time worked at the right) and **Areas** lists.
- Create and edit goals, measures, projects, tasks, habits and areas. Clicking a goal or project opens its page, clicking a task its popup; each page has Edit.
- **Habit sheet** (a habit's form, opened from Plan, a project or a goal): besides the fields, including the optional duration in minutes, an existing habit shows a **Done yesterday** toggle when it is active and scheduled on yesterday's weekday (`times_per_week` always) or already checked for yesterday; turning it on or off checks or unchecks the habit for yesterday at once, apart from Save and Cancel. A new habit has none.
- **Goal page:** header with title, progress, date range, status and deadline badge, and the description; **measures** with progress bars and their controls in the row (− / + by step, direct editing of the value, a done switch for yes/no, read-only check-ins for a habit measure); the **projects** serving the goal (active first, then backlog and paused; completed ones counted); open tasks and habits of the goal; **work** logged on the goal this week and in total (§5); its **weekly notes**, newest first.
- No planets or other space visuals in Plan.

### 6.5 Review
The review is the main place where projects and goals are updated.
- **Calendar weeks:** weeks are named by their ISO number, "CW 45", with the date range beside it where there is room.
- **Review week:** on Sunday the Monday–Sunday week ending today, on any other day the previous Monday–Sunday week. One review per week.
- **Week summary as a dashboard**, used on the Review tab, a past review's page and step 1 of the guided review:
  - **Figures** across the top: time worked (against the weekly hour target when set), daily average, time on goals, habits kept (check-ins counted up to what each habit expects, of all expected) and done (tasks completed, projects finished).
  - **Panels** in a 12-column grid when the summary is at least 1100 px wide, stacked in this order below that: goals (7 columns) beside the plan (5), time by area / goal / project (5) beside the recent weeks (7), the days across the full width, then habits, done this week and the history in three equal columns (two without the history). Panels side by side end at the same height, whatever their content. Without the plan panel, goals take the whole row. At 1440 × 900 the header, figures and first two rows fit without scrolling.
  - **Goals:** each active goal with its progress (the week's gain as a lighter segment), its change in the week (§5, "Weeks") and its work that week on one line; below it only the measures that changed ("7 → 9 / 10 km", "+2"); all measures stay on the goal page.
  - **Time by** as bars (a switch; unassigned time as "Other"); **recent weeks** as 8 bars with the 4-week average line and headline.
  - **Days:** the seven day timelines side by side on one hour axis (as on Home), each headed with its weekday, date and hours worked; the hours scroll inside the panel.
  - **Habits:** kept of due per habit; **done this week:** the completed tasks and finished projects, newest first.
- **Review tab:** a header with the week switcher (‹ week ›, and "This week" while another week is shown; the week is kept in the address) and the "Start / Continue / Edit weekly review" button for the review week (§5; its tooltip names the week), then the dashboard of the **shown week** (the current week so far, unless another is chosen) with two panels of its own: the plan for the shown week (written in the completed review of the week before; each review keeps its plan) and the history (the latest 5 reviews with week and score, "Show all" for every one).
- **Guided flow**, as full pages with a progress indicator and Back / Next:
  1. **Look back:** the review week's summary: the work done.
  2. **Projects:** go through each active project and update it: status, next steps (mark, unmark, add) and deadline, and write its weekly note. Changes apply immediately.
  3. **Goals:** for each active goal, update its status and the values of its number and yes/no measures, and write its weekly note. Changes apply immediately.
  4. Score the week (1–10) and write a reflection.
  5. Write the plan for next week.
  6. Save: sets `completed_at` and stores a progress snapshot of each measure of an active goal.

  Score, reflection and plan are kept as a draft when changing steps or leaving, so a review can be continued later. Weekly notes are saved as they are written. A completed review can be edited and saved again.
- **History:** list of past reviews with score and plan; each opens in full, with that week's summary (goal progress saved with the review) and the weekly notes of that week.
- Later: longer-term stats (score trends, habit streaks).

### 6.5a Stats

A desktop screen (`/stats`, `Shift+S`) for how work, review scores, habits and focus on goals develop over calendar periods. The header has the **period picker**: month, quarter, year or all time, with ‹ › to step to the previous or next period of the same kind (› is disabled on the current one, ‹ on the one where Orbit was first used). The default is the current month; the period is kept in the address (`?period=2026-11`, `2026-Q4`, `2026`, `all`) and an invalid or future one shows the current month. "All time" starts at the **first-use date**, the earliest log entry, habit check or completed review. Every period is cut there: days, weeks and trend points before it are left out, and there is no comparison with a period that ended before it.
- **Figures:** time worked, daily average (up to today for the current period), average review score (one decimal, with "4 of 5 weeks reviewed"), habit adherence (check-ins kept out of expected, as in the week summary) and share of time on goals. Daily average, score and the two shares show their change from the previous period of the same kind (percent, difference, percentage points); none for all time.
- **Trends:** four small charts (hours, review score, habit adherence, share on goals), one point per week for a month or quarter and one per month for a year or all time; the current week or month is marked "so far" and a missing value breaks the line.
- **Weeks and periods:** values kept per week (score, habits) count for the period holding the week's Thursday; time is counted by the date of each entry, so a week's point shows the whole week while the figures use exact dates.
- **Work calendar:** a full year of days, one column per week, shaded in four steps by the time worked as a share of the busiest day; the days of the shown period are emphasised, the others dimmed. For all time it shows the 53 weeks up to the current week.
- **When you work:** a weekday × hour heatmap of the shown period; an entry's time is spread over the hours between its start and end (as on the day timeline).
- **Habits:** every active habit with its current and best streak, check-ins kept of expected in the period and the time logged on it, longest current streak first; a habit opens its calendar of checked, missed (a due, unchecked day before today) and neutral days.
- **Time by:** the period's time grouped by area, goal or project, as in the week summary (same switch, colours and attribution).
- **Projects:** the projects with time in the period, most first, each with its time in the period and in total (all time) and, for a completed project, the days from creation to completion.
- **Tasks:** tasks completed and created in the period, the median time from creation to completion (days, or hours under a day) and a chart of tasks completed per week or month. Output is counted in tasks, not projects, so a long project does not look like a failure.
- **Goals:** the active goals that had started by the end of the period, each with its progress at the period's end, its change in the period (points), a small chart of its progress per week or month (rebuilt from the measures' value history and the habit check-ins) and a **projected finish**: the date it reaches 100 % if the pace of the last 28 days (or since its start, when shorter; under 7 days is "too early to tell") continued, compared with its end date ("N days before / after the deadline"). A goal at 100 % reads "Complete"; one without progress "No progress lately".

### 6.6 Settings
- Reminders, default reminder time, weekly review day and time, deadline lead time.
- **Review:** the weekly hour target (empty for none), shown in the week summary.
- **Sync:** the server address and this device's token, the time of the last successful sync and whether the last attempt failed (and why: no connection, token refused, different schema version, server error), "Sync now" and "Disconnect".

### 6.6a Workouts (phone only)
The Workouts screen exists only in the phone layout (a wide window sends its address to Home; the dock has no entry). Below a running session it shows **Next up** (the workout planned today and not done today, by name, else the first planned on the next six days, with each exercise's target and suggested weight and a Start button; left out without training days) and **This week** (Monday to Sunday with the finished sessions and the still planned workouts, and "2 of 3 planned"). Then **Workouts** and **Exercises**, each sorted by name with a "New" button and an empty state that creates the first one. A workout row shows its name, its training days and its exercises' names (supersets joined with "+"), an exercise row its name and type (with the unit for endurance). Tapping a workout row opens its form, tapping an exercise row its history (whose Edit opens the form); each form also deletes after confirmation. The workout form has a name, the exercises as a list (**Add exercise** opens a list with a search where several can be ticked and a new one created, which go to the end; each is moved by dragging its handle, or with `Alt+↑` / `Alt+↓` on it, and can be removed; an exercise is in the list at most once), per strength or bodyweight exercise an optional target (sets, rep range, last to failure, warm-ups for strength, progression and step), "Superset with next", training days, and optional Project, Goal and Habit. The exercise form of a strength exercise also has its equipment (barbell with bar weight, dumbbells, machine or other). Deleting an exercise removes it from every workout that has it. A running session is shown at the top with its running time and **Continue**; while none runs, each workout row has a start button and **Empty session** starts one without exercises. **Recent sessions** lists the 10 most recent finished sessions (name, date, time range, length, and "N bests" when it set new bests); tapping one opens its summary.

**Exercise history** (`/workouts/exercises/<id>`, from the exercise list): name, type and Edit; best set, best estimated one-rep max and number of sessions (bodyweight: best set, most reps in a session, sessions; other types: sessions); a trend of the last 20 sessions from two on (best estimate, top weight or volume; bodyweight: best set or total reps); then the sessions with their work sets, newest first, marked "Best" when they set a new best, opening their summary. Without sets: "No sets yet".

The **session screen** (phone only) is at `/workouts/sessions/<id>` (the exercise list) and `/workouts/sessions/<id>/<exercise>` (the focus view, running sessions only); see Workout sessions. A card's menu moves it up or down, replaces it (only while it has no sets) or removes it (with its sets, after confirming). A finished session shows date, start and end, and every exercise with its sets. A running session is finished or discarded, a finished one deleted, each after confirming.

### 6.7 Design and interaction
The app should feel calm, clear and quick. These guidelines hold for every screen; the shared components and design tokens that implement them are in `src/core/ui/` (in development, `/dev/components` shows them all):
- **Desktop first:** the desktop window opens maximised; layouts use the width of a desktop window (columns, side panels) and still work in a narrower browser window. Keyboard use is first-class: Enter saves forms, Escape closes them.
- **Keyboard shortcuts** (desktop and browser; never while typing in a field or while a dialog, sheet or menu is open, and never with Ctrl/Alt/Meta except `Ctrl+K` and `Ctrl+,`): `T` new task, `L` log work (both as sheets over the current screen), `F` the focus launcher beside the dock (on Home its focus field, while a session runs focus mode), `N` Home's daily note, `Shift+H` / `Shift+P` / `Shift+R` / `Shift+S` Home, Plan, Review, Stats, `Ctrl+,` Settings, `?` an overlay listing all shortcuts, `Ctrl+K` the command palette. Buttons and navigation entries show their shortcut in the tooltip or as a hint. `Esc` in a field outside a dialog or sheet leaves the field; on a button or link with keyboard focus it takes the focus away; on Home it clears the To do or habit highlight. On Plan's Roadmap `+` / `−` zoom, `0` shows today, the arrow keys, `Home` and `End` move through rows and their tasks, `Enter` opens the page and `Esc` closes the inspector. On a project, goal or task page `Esc` goes back to the screen it was opened from (to Plan when it was opened by its address).
- **Command palette** (`Ctrl+K`): a search field over a list of commands, filtered by every typed word: create a task, project, goal, habit or area and log work; go to Home, Plan, Review, Stats, Settings or any project, goal or open task; start focus on any open task, active habit or active project, or on the typed text as Home's focus field reads it (`title # project`); while a session exists pause/resume, complete, end and set the time limit; switch the theme; sync now (when connected). Each entry shows its kind and shortcut; arrows move, Enter or a click runs, Esc closes.
- **Name and icon:** Orbit; the icon is two crossed, tapered rings woven over and under each other, in the app's indigo and off-white on a tile in the colours of the app's ground, drawn by `scripts/make-icons.mjs` (`npm run icons`) for the desktop, web and Android.
- **Visual identity:** dark only, clean and modular: tiles (14–20 px radii, 1 px borders) on a calm ground, no textures or illustrations. All text is **Inter** (bundled), with tabular numerals for timers.
- **Colour themes:** five dark themes (Slate, Forest, Ember, Plum, Graphite), switchable live from Settings and the command palette; only colours change. Each theme has a ground, surfaces, one accent, red for overdue, amber for soon, the lightness and strength of the two item colour levels, and the eight older project colours. The choice is a local setting.
- **Slate cards:** in the default theme the tiles have the colour of the ground and are set apart by their outline (inner surfaces one step lighter); its item colours are vivid; project headers keep their tint, and To do rows are outlined clearly in their project colour.
- **Item colours:** a project, goal or area colour is a hue (0–355° in steps of 5) at a regular or deep level, stored as `h<hue>` or `h<hue>d`; each theme decides how the two levels look, so colours follow the theme and keep 3:1 contrast. A new item gets the candidate colour farthest (perceptually, in Slate's colours) from those in use by its kind: active projects, active goals, all areas. The forms pick a colour with a hue strip (ticks for the hues in use) and a Regular/Deep switch, the farthest colour pre-selected; a colour never changes by itself. Settings → Appearance offers **Spread colours**, which after a confirmation gives the active projects, the active goals and the areas well-separated colours in one synced change. Older slot and `#RRGGBB` values keep showing as before.
- **Colour coding:** every project has its own colour (an item colour), shown the same everywhere it appears: a rail and tint on its tile and page, a chip with its name on its tasks and habits, a rail on its next steps. Goals use the same palette; areas stay small chips with a dot. The name always accompanies the colour. Body text meets 4.5:1 contrast. Keyboard focus shows a visible ring; pointer clicks do not.
- **Phone layout:** below 640 px width (the Android app and narrow browser windows) the app is one column with a bottom navigation (Home, Today, Workouts, Settings) instead of the dock, clear of the system bars, with touch targets of at least 44 px and no hover-only controls. Home has no day line, Now card and active projects (the timeline is the Today screen, one day at a time with previous/next and swipe); Plan, Review and Stats are desktop screens, and Workouts (§6.6a) is a phone screen. How the phone behaves is in §6.8.
- **Dropdowns:** a field that picks one value from a list is a styled dropdown (a field-like button and a popup list on the app's own surface), not the browser's native select. It supports groups, optional colour dots (project colours), the keyboard (arrows, Enter, Escape, type-ahead) and works inside sheets.
- **Less text, more structure:** metadata as chips, icons and badges instead of text lines: status as a colored chip, deadlines as a badge colored by urgency ("Overdue" in red; "Today", "Tomorrow" or "In N days" in amber within the lead time; otherwise the date). Absent values are left out instead of written out ("No area", "No deadline").
- **Compact lists:** dense rows and no duplicate rows for the same item on one screen.
- **Detail pages:** a header with title, status, area and deadline; actions in the header or a menu instead of rows of large buttons.
- **Empty states:** an icon, one line of text and the action that fills the section.
- **Motion:** list changes animate in and out briefly (at most 300 ms), skipped when the system asks to reduce motion.
- **Messages:** short confirmations ("Task completed", "Work logged", …) appear as a compact card at the top of the window that disappears on its own after 3 seconds (not while the pointer is on it or it has focus) and has a close button; an action such as Undo is part of the card while it is shown, and a new message replaces the current one.

### 6.8 On the phone
The phone layout should feel like a native Android app. On the desktop none of this applies.
- **Back** (button or gesture) closes what is open on top (menu, sheet, question), then goes up one screen, then to Home; on Home it puts the app in the background without ending it. After finishing a workout it leads to Workouts. Tabs keep their scroll position and are not retraced. The Android app stays in portrait.
- **Screen changes:** detail screens have a top bar with Back, slide in and out; tabs fade briefly. The old screen stays visible until the new one shows its data, so nothing flashes empty.
- **Touch:** rows and buttons light up softly while held, not on a quick tap or when scrolling starts; ticking a habit shows only the tick. No tooltips, focus rings after a tap, text selection on controls or resize handles. Short vibrations when a habit is ticked, a task is completed, a row is picked up or a swipe passes its threshold.
- **Sheets:** forms, menus and pickers are bottom sheets that stay above the keyboard and close by dragging down, a tap beside them or Back. A form with changes first asks "Discard changes?".
- **Home:** the quick start is one row, an empty note one line until it is tapped, habits are full-width rows (a tap anywhere but on the start button ticks), and a floating **+** at the bottom right adds a task: a small sheet with the title and chips for Today, Tomorrow, another date and the project; "More" opens the full form.
- **Task rows** have no handle: title on one line, project and deadline on the next. A long press picks a row up to move it. Swiping right completes the task, swiping left opens a sheet to change its date (today, tomorrow, next week, a date, none). Swipes that start at the screen edge are Android's Back.
- **Task screen:** title, chips, notes, due date, project and log, with Complete and Start focus in a bar at the bottom (in place of the navigation) and Edit, next step and Delete in a menu.
- **Project screen:** title with status, deadline, goal and description, and the open tasks with "Add task"; no habits, log or weekly notes. Opened from a task or a project reminder.
- **Completing a focus session** is one sheet: the note, and, when the project is left without a next step, what is next; leaving that empty skips it.
- **Dates** read "Today", "Tomorrow", "Yesterday" or "7 Nov" (with the year when it is another one) instead of `dd-mm-yyyy`, and are picked from a calendar with shortcuts; times are picked on two wheels.
- **Today** always offers Log work for the day shown in its header.
- **Settings** are grouped rows with their value, a row opening its choice in a sheet. A failed sync shows as the first row, and as a dot on the Settings tab when it needs attention (at once for a refused token, server error or schema version; without a connection only after a day).
- The **rest timer** of a workout is docked above the navigation.

## 7. Sync

- Local SQLite is the source of truth for the UI; the app never waits on the network.
- Every change updates `updated_at`; local changes since the last upload are found by it.
- Sync cycle:
  1. **Push:** send all rows changed since the last complete upload.
  2. **Pull:** fetch, page by page, the rows with a change number after the cursor of the last pull (the server numbers every stored row, so no overlap is needed); apply each if newer than the local copy (last-write-wins per row, by `updated_at`).
  3. Store the new watermarks (in the local settings).
- The server enforces last-write-wins too: it ignores an incoming row whose `updated_at` is not newer than the stored one. Device clocks therefore decide which edit wins. Apart from that, the server has no business logic: it stores rows.
- Deletes are soft (`deleted_at`) so they propagate. Local settings are never synced.
- Habit checks, weekly reviews, the timer, weekly notes and daily notes get IDs derived from their natural key (habit + date, week start, the fixed timer ID, target + week), so the same record created on two devices is one record.
- Trigger sync on app start, when the app comes back to the foreground, a few seconds after local changes, every 5 minutes while the app is open, and with "Sync now" in Settings (and pull-to-refresh on the phone). Failures are silent, retried later and shown in Settings.
- **Server:** a Cloudflare Worker with a D1 database, one table per entity. Every request carries the device's token (`Authorization: Bearer …`); the Worker compares it with a secret and refuses anything else. There are no accounts and no sign-up.
- **First connection of a device:** if the server has no data, the device uploads its data; otherwise the device's local data is replaced by the server's after a confirmation.
- **Reminder check:** `POST /api/reminder-check` answers whether a habit reminder (habit + date), a task or a project reminder is still needed, from the rows the server holds (an unknown id is needed). The phone asks it when a reminder is due (§8).
- The Worker also serves the browser build; the browser build works on its own local data until its token is entered; connecting to a server that has data replaces that local data after the confirmation.

## 8. Notifications

Desktop notifications, shown by the Tauri app while it runs (it can keep running in the tray). The browser build shows none.
- **Habits:** a reminder at each habit's `reminder_time` (or the default reminder time) on every day it is due and not yet checked.
- **Deadlines:** for open tasks and active projects with an own deadline, a reminder at the default reminder time when the deadline enters the lead time, and one on the day itself.
- **Focus session:** when the worked time reaches the session's time limit, a notification and a sound (§5).
- **Weekly review:** at the configured review day and time (default Sunday 18:00), opening the review flow; skipped when that week's review is already completed.

Clicking a reminder opens its screen: Home for habits, the task page for tasks, the project detail for projects.

**On Android** the phone reminds on its own (each device has its own Reminders switch):
- Habit and deadline reminders and the end of a focus session are handed to Android's alarm service for the next 7 days whenever the app runs (start, resume, any change or sync, midnight), replacing the earlier ones, so they come while the app is closed; they are set again after a restart. No weekly review reminder (the review is not on the phone).
- **Check before showing:** when a habit or deadline reminder is due, the phone asks the server (§7) whether it is still needed (habit unchecked that day, task open, project active) and shows it only then; without a server, a connection or an answer within 5 seconds it shows it anyway.
- **Ongoing notification** while a session exists: "Thesis · Running since 10:15" or "Paused · 25 min"; removed when the session ends; tapping opens focus mode.
- Tapping a reminder opens Home for a habit, the task or project screen for a task or project (Back leads to Home), focus mode for the end of a session.
- **Workout** (§5 Workout sessions): the rest and timed-run alerts come on their own channel with sound and vibration, whatever the reminders switch. While a session runs, a silent ongoing notification shows its name and running time; during a rest also the countdown, what comes next, and **+15 s**, **Skip** and **Open**. The two actions work while the app is asleep: they move or cancel the rest alert and the countdown, which the app applies when it runs again (+15 s also keeps the longer rest for the exercise). Finishing or discarding removes the notification.
- The app asks for the notification permission (Android 13+) while reminders are on; when it is denied, Settings says so. Settings on the phone show the reminders switch, the default reminder time and the lead time.
- Implemented by the app's own Android plugin (`src-tauri/src/reminders.rs` and the Kotlin `reminders` package), since a reminder has to run code when it is due.

## 9. Milestones

The app was rebuilt from scratch in this order, one OpenSpec change each (features in small batches). All of it is done:

1. **Rebuild foundation:** Tauri + React + TypeScript skeleton, desktop and browser builds, platform layer, quality tooling, this spec.
2. **Local database:** Drizzle schema with the sync columns, the Tauri SQLite plugin on the desktop and SQLite WASM in the browser.
3. **Sync server:** Cloudflare Worker + D1, token login, push/pull sync, deploy of the Worker and the browser build.
4. **App shell:** navigation, theme, shared components, messages.
5. **Features** (one change, `features`): areas, goals and measures; projects and tasks (with next steps); habits; work log, timer and focus mode; Home; Plan; Review with weekly notes; Settings; desktop notifications.
6. **Android companion** (Tauri mobile): phone layout below 640 px (bottom navigation Home, Today, Settings), Home with focus, habits, To do and Done today, quick add, the Today timeline with day navigation and swipe, sync with the deployed server; then Android notifications (habit and deadline reminders checked with the server before showing, the ongoing timer notification).
7. **Stats:** the Stats tab with periods, figures and trends, habit streaks, the work calendar and heatmap, time and task breakdowns, goal progress and projected finish.
8. **Android release:** a release APK signed with the developer's own key (kept outside the repository), allowing only https.

Version 1.0.0 is the first release: Linux desktop (`.deb` and AppImage), the hosted browser build and the signed Android app.

**Later:** Windows/macOS builds.

## 10. Open questions

None at the moment.
