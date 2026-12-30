# workouts Specification

## Purpose

Lets the user track workouts in Orbit on the phone: exercises of three types and workouts built from them, as the starting point for workout sessions.

## Requirements

### Requirement: Exercises
The user SHALL be able to create, edit and delete exercises. An exercise SHALL have a name and a type: strength (reps and weight), bodyweight (reps), endurance (distance and duration) or timed (a duration per set, see "Timed exercises"). A name is required and, ignoring case and surrounding spaces, SHALL be unique among the exercises that are not deleted.

#### Scenario: Create a strength exercise
- **WHEN** the user creates the exercise "Bench press" with the type strength
- **THEN** it is saved with that name and type and appears in the exercise list

#### Scenario: Name required
- **WHEN** the user saves an exercise with an empty name
- **THEN** it is not saved and the form shows "Enter a name"

#### Scenario: Duplicate name
- **WHEN** the exercise "Bench press" exists and the user saves a new exercise named " bench press "
- **THEN** it is not saved and the form shows "An exercise with this name exists"

#### Scenario: Create a timed exercise
- **WHEN** the user creates the exercise "Hamstring stretch" with the type timed
- **THEN** it is saved with the hold time 0:30, 3 rounds and the switch time 0:10

### Requirement: Distance unit of endurance exercises
An endurance exercise SHALL have a distance unit, km or m, defaulting to km. Exercises of the other types SHALL NOT store a distance unit.

#### Scenario: Swimming in meters
- **WHEN** the user creates the endurance exercise "Swim" with the unit m
- **THEN** it is saved with the type endurance and the unit m

#### Scenario: Unit dropped for other types
- **WHEN** the user changes the endurance exercise "Run" (unit km) to the type bodyweight and saves
- **THEN** it is saved with the type bodyweight and no distance unit

### Requirement: Workouts
The user SHALL be able to create, edit and delete workouts. A workout SHALL have a name (required) and an ordered list of at least one exercise, each exercise at most once.

#### Scenario: Create a workout
- **WHEN** the user creates the workout "Push day" with the exercises Bench press, Overhead press and Dips
- **THEN** it is saved with these exercises in this order

#### Scenario: No exercises
- **WHEN** the user saves a workout without exercises
- **THEN** it is not saved and the form shows "Add at least one exercise"

#### Scenario: Exercise only once
- **WHEN** Bench press is already in the workout being edited
- **THEN** Bench press is not offered when adding another exercise

### Requirement: Order of a workout's exercises
In the workout form, added exercises SHALL go to the end of the list, and each exercise SHALL be removable with one tap and movable to any place by dragging its handle. With a keyboard or screen reader, Alt+Up and Alt+Down on the handle SHALL move it one place, and the new place SHALL be announced. "Superset with next" SHALL stay with its exercise when it moves; removing an exercise links the one linked with it to the following one; the last exercise SHALL never be linked.

#### Scenario: Move up
- **WHEN** the workout lists Bench press, Overhead press, Dips and the user drags Dips above Overhead press and saves
- **THEN** the workout's exercises are Bench press, Dips, Overhead press

#### Scenario: Keyboard move
- **WHEN** the user presses Alt+Up on the handle of Dips, the third of three
- **THEN** Dips is second, keeps the focus, and "Dips moved to place 2 of 3" is announced

#### Scenario: Linked exercise moved to the end
- **WHEN** an exercise with "Superset with next" is moved to the last place
- **THEN** it is no longer linked

### Requirement: Links of a workout
A workout SHALL optionally link to a project, a goal and a habit. The form SHALL offer non-completed projects, active goals and active habits, plus the workout's current links. A link to an item that has been deleted SHALL be treated as no link.

#### Scenario: Link a habit
- **WHEN** the user picks the habit "Gym" for the workout "Push day" and saves
- **THEN** the workout is linked to the habit "Gym"

#### Scenario: Deleted habit
- **WHEN** the habit linked to a workout is deleted
- **THEN** the workout shows no habit and its form has no habit selected

### Requirement: Deleting an exercise
Deleting an exercise SHALL ask for confirmation, and SHALL remove it from every workout that contains it. The workouts themselves SHALL be kept.

#### Scenario: Removed from workouts
- **WHEN** the user deletes the exercise Dips, which is in the workout "Push day"
- **THEN** "Push day" lists only its other exercises

### Requirement: Workouts screen on the phone
The phone SHALL have a Workouts screen with these parts, in order:
1. The running session, if any.
2. Next up and This week (see workout-plans).
3. The sections Workouts, Recent sessions and Exercises.

Workouts and Exercises are sorted by name, and each has a button that opens the form for a new one. A workout row SHALL show its name, its training days and its exercises' names, plus a start button when no session runs. An exercise row SHALL show its name and type. While no session runs, the screen SHALL also offer starting an empty session. Tapping a workout row SHALL open its form. Tapping an exercise row SHALL open its history (see exercise-history), whose Edit opens its form. Each form also offers deleting after confirmation.

#### Scenario: Empty screen
- **WHEN** no exercises and no workouts exist and the user opens the Workouts screen
- **THEN** each section shows an icon, a short line and the button that creates the first one

#### Scenario: Edit an exercise
- **WHEN** the user taps the exercise row "Bench press" and then Edit
- **THEN** the exercise form opens with the name "Bench press" and the type strength

#### Scenario: Start buttons
- **WHEN** no session runs and the workout "Push day" exists
- **THEN** the row of "Push day" has a start button and the screen offers starting an empty session

### Requirement: Workouts only in the phone layout
The Workouts screen SHALL exist only in the phone layout. In a window 640 pixels or wider, its address SHALL lead to Home, and no workout entry SHALL appear in the sidebar.

#### Scenario: Wide window
- **WHEN** the Workouts screen's address is opened in a 1280 pixel wide window
- **THEN** Home is shown

### Requirement: Start a workout session
On the phone the user SHALL be able to start a session from a workout or empty. A session from a workout SHALL get the workout's name, its exercises in order, and its project, goal and habit (as resolved links). An empty session SHALL be named "Workout" and have no exercises or links. The session's start SHALL be the current time.

#### Scenario: Start from a workout
- **WHEN** the user starts the workout "Push day" (Bench press, Dips; habit "Gym") at 18:05
- **THEN** a running session "Push day" started at 18:05 with Bench press and Dips and the habit "Gym" opens

#### Scenario: Start empty
- **WHEN** the user starts an empty session
- **THEN** a running session "Workout" without exercises opens

### Requirement: One running session
At most one session SHALL run at a time. While one runs, the Workouts screen SHALL show it at the top with its name and running time and a Continue button that opens it, and SHALL NOT offer starting another. A running session SHALL stay running when the app is closed and reopened.

#### Scenario: Continue after reopening
- **WHEN** a session started at 18:05 is running and the app is closed and opened again at 18:40
- **THEN** the Workouts screen shows the session with a running time of 35 minutes and Continue

#### Scenario: No second start
- **WHEN** a session is running
- **THEN** the Workouts screen offers no button that starts a session

### Requirement: Session name
The session screen SHALL show the session's name in its header (see "Session header"); tapping it SHALL let the user change it. An empty name SHALL NOT be saved; the previous name is kept.

#### Scenario: Rename
- **WHEN** the user renames the running session "Workout" to "Morning swim"
- **THEN** the session is named "Morning swim"

### Requirement: Change the exercises of a session
In a session the user SHALL be able to add an exercise (to the end; only exercises not yet in the session and not deleted are offered), move an exercise up or down, replace an exercise that has no sets with another one in its place, and remove an exercise. Removing an exercise that has sets SHALL ask for confirmation and delete its sets. These changes SHALL NOT change the workout the session started from, except through "Add to plan" when finishing (see "Finish confirmation").

#### Scenario: Add an exercise
- **WHEN** the running session has Bench press and the user adds Pull-ups
- **THEN** the session lists Bench press, Pull-ups and the workout is unchanged

#### Scenario: Replace
- **WHEN** Dips has no sets and the user replaces it with Push-ups
- **THEN** Push-ups is in the session at Dips' place and Dips is not

#### Scenario: Replace not offered with sets
- **WHEN** Bench press has a logged set
- **THEN** replacing Bench press is not offered

#### Scenario: Remove with sets
- **WHEN** the user removes Bench press, which has two sets, and confirms
- **THEN** Bench press and its two sets are no longer in the session

### Requirement: Log sets
The user SHALL be able to log sets for each exercise of a session, in order, through its set rows (see "Set rows") or the focus view (see "Focus view"), and edit or delete a logged set by tapping it. A strength set SHALL have reps (a whole number of at least 1) and a weight in kg (at least 0, decimals allowed). A bodyweight set SHALL have reps and optionally an added weight in kg: positive for weighted, negative for assisted, decimals allowed, from −200 to 200, where 0 means none. An endurance set SHALL have a distance in the exercise's unit (more than 0, decimals allowed) and a duration as `m:ss` or `h:mm:ss` (more than 0). An invalid set SHALL NOT be logged and its row shows the error.

#### Scenario: Strength set
- **WHEN** the user logs 8 reps at 60 kg for Bench press
- **THEN** Bench press lists the set "8 × 60 kg"

#### Scenario: Bodyweight set
- **WHEN** the user logs 12 reps without added weight for Pull-ups
- **THEN** Pull-ups lists the set "12 reps"

#### Scenario: Weighted bodyweight set
- **WHEN** the user logs 11 reps with +10 kg for Dips
- **THEN** Dips lists the set "11 reps at +10 kg"

#### Scenario: Assisted bodyweight set
- **WHEN** the user logs 10 reps with −15 kg for Assisted dips
- **THEN** Assisted dips lists the set "10 reps at −15 kg"

#### Scenario: Added weight out of range
- **WHEN** the user logs 10 reps with +250 kg for Dips
- **THEN** no set is logged and the row shows "Enter an added weight from −200 to 200 kg"

#### Scenario: Endurance set
- **WHEN** the user logs 5.2 km in 28:40 for Run
- **THEN** Run lists the set "5.2 km in 28:40"

#### Scenario: Invalid reps
- **WHEN** the user logs 0 reps for Dips
- **THEN** no set is logged and the row shows "Enter at least 1 rep"

#### Scenario: Invalid duration
- **WHEN** the user logs 3 km with the duration "12" for Run
- **THEN** no set is logged and the row shows "Enter the time as m:ss or h:mm:ss"

### Requirement: Pace of endurance sets
An endurance set SHALL show its pace: minutes and seconds per km for an exercise in km, per 100 m for an exercise in m.

#### Scenario: Running pace
- **WHEN** a Run set (km) is 5 km in 27:30
- **THEN** it shows the pace "5:30 /km"

#### Scenario: Swimming pace
- **WHEN** a Swim set (m) is 1500 m in 30:00
- **THEN** it shows the pace "2:00 /100 m"

### Requirement: Last time
For each exercise of a session, "last time" SHALL be its work sets (not warm-ups) in the most recently started finished session, other than this one, that has work sets for it, in any workout. Each set row SHALL show last time's set at its position, and the date of that session SHALL be shown with the exercise. A planned row SHALL suggest the progression's suggestion for its position when there is one (see workout-plans, "Suggestion from progression"), else last time's set at its position. The open row after them SHALL suggest this session's last logged work set of the exercise, else last time's last set. Without any of them it is empty. A suggestion SHALL include a bodyweight set's added weight.

#### Scenario: Prefill the first set
- **WHEN** last time Bench press had 8 × 60 kg and 6 × 62.5 kg, it has no target, and no set is logged yet in this session
- **THEN** the first row suggests 8 reps and 60 kg, the second 6 reps and 62.5 kg, and last time's sets are shown in their rows

#### Scenario: Prefill past last time's sets
- **WHEN** last time had two sets, and three sets of 8 × 60 kg are already logged in this session
- **THEN** the open row suggests 8 reps and 60 kg (this session's last set)

#### Scenario: Added weight carried over
- **WHEN** Dips has no target and last time had 10 reps at +10 kg
- **THEN** its first row suggests 10 reps at +10 kg

#### Scenario: From another workout
- **WHEN** Bench press was last done in the workout "Full body" and the user now does it in "Push day"
- **THEN** last time shows the sets from "Full body"

#### Scenario: Never done
- **WHEN** an exercise has no sets in any finished session
- **THEN** no last time is shown and its one open row is empty

### Requirement: Session header
The session screen SHALL keep a header at its top while scrolling, with the session's name and, while it runs, the running time as `m:ss` or `h:mm:ss` counting every second, a Finish button and a menu with Discard. A finished session's header SHALL show its name and Done, with Delete in the menu. No control of the session screen SHALL be covered by the bottom navigation.

#### Scenario: Live time
- **WHEN** a session started 12 minutes and 47 seconds ago is open
- **THEN** the header shows "12:47" and a second later "12:48"

#### Scenario: Finish from the header
- **WHEN** the user has scrolled to the last exercise and taps Finish in the header and confirms
- **THEN** the session is finished

### Requirement: Set rows
Each exercise of a session SHALL list its sets as rows with the set's number, last time's set at that position (see "Last time") and the set's values. Logged sets SHALL be shown as done. Planned rows SHALL follow: up to the target's number of sets when the exercise has a target (see workout-plans), else last time's sets beyond the logged ones. Then there is always one open row. A suggested value SHALL look muted until the user changes it. Checking a planned or open row SHALL log its shown values as the next set.

#### Scenario: One tap per set
- **WHEN** last time Bench press had 8 × 60 kg and 6 × 62.5 kg and the user checks the first row without changing it
- **THEN** the set 8 × 60 kg is logged and the first row is shown as done

#### Scenario: Changed value
- **WHEN** the user changes the weight of a planned row from 60 to 62.5
- **THEN** 62.5 is shown in the normal text colour and the reps stay muted

#### Scenario: More sets than last time
- **WHEN** last time had two sets and both are logged in this session
- **THEN** an open row for the third set is shown

#### Scenario: Rows from the target
- **WHEN** Pull-ups has the target 3 × 8–12 and last time had two sets
- **THEN** three planned rows are shown before the open row

### Requirement: Rest timer
Logging a set of an exercise that is not timed SHALL start a rest countdown of the exercise's rest time (90 seconds until changed), unless the exercise is in a superset and is not the last of its group (see workout-plans, "Supersets"). The countdown is shown in a bar above the bottom navigation with the time left, −15 s, +15 s and Skip. Changing the time SHALL also store it as that exercise's rest time (15 seconds to 10 minutes). At zero the app SHALL play a sound and vibrate, and the bar SHALL close. Logging another set SHALL start the countdown again.

#### Scenario: Starts after a set
- **WHEN** the user logs a set of Bench press, whose rest time is 90 seconds
- **THEN** the rest bar counts down from 1:30

#### Scenario: Bodyweight set
- **WHEN** the user logs a set of Pull-ups, whose rest time is 2:00
- **THEN** the rest bar counts down from 2:00

#### Scenario: Longer rest remembered
- **WHEN** the rest bar counts down for Bench press and the user taps +15 s twice
- **THEN** the countdown has 30 seconds more and Bench press's rest time is 2:00 the next time

#### Scenario: Skip
- **WHEN** the user taps Skip
- **THEN** the bar closes without a sound

#### Scenario: Time up
- **WHEN** the countdown reaches zero while the session screen is open
- **THEN** a sound plays, the phone vibrates and the bar closes

### Requirement: Timed exercises
A timed exercise SHALL have a hold time (default 0:30), a number of rounds (default 3) and a switch time between holds (default 0:10), editable in its form. Its sets SHALL have a duration, entered as seconds or `m:ss` (more than 0) and shown as `m:ss`.

#### Scenario: Timed set
- **WHEN** the user logs "45" for Plank
- **THEN** Plank lists the set "0:45"

#### Scenario: Change the rounds
- **WHEN** the user sets 4 rounds and a hold of 0:45 for "Hamstring stretch" and saves
- **THEN** its next run has four holds of 0:45

### Requirement: Run a timed exercise
A timed exercise's card SHALL offer Start, which runs its rounds: hold, switch, hold … ending after the last hold, showing the phase, the round and the time left large. Each phase change SHALL play a short sound and vibrate, the end a chime. Each finished hold SHALL be logged as a set of the hold time. Pause SHALL hold the countdown; Stop SHALL end the run, keeping the sets of finished holds.

#### Scenario: Three rounds
- **WHEN** the user starts "Hamstring stretch" (0:30 hold, 3 rounds, 0:10 switch) at 10:00:00
- **THEN** it holds until 10:00:30, switches until 10:00:40, and ends at 10:01:50 with three sets of 0:30 logged

#### Scenario: Stopped early
- **WHEN** the user stops that run during the second switch
- **THEN** two sets of 0:30 are logged

#### Scenario: Paused
- **WHEN** the user pauses during a hold with 0:12 left and resumes a minute later
- **THEN** the hold goes on from 0:12

#### Scenario: Back from the background
- **WHEN** the app returns to the foreground after the run would have ended
- **THEN** the run shows as finished with all its sets logged

### Requirement: Timers kept on the device
The rest countdown and a timed exercise's run SHALL belong to the device and SHALL NOT be synced. They SHALL keep counting while the user is on another screen or the app is in the background, and show the right time when the session screen is open again. Finishing or discarding the session SHALL stop them.

#### Scenario: Other screen
- **WHEN** a rest countdown has 1:00 left and the user opens Home for 20 seconds and returns
- **THEN** the countdown shows 0:40

#### Scenario: Finished session
- **WHEN** a rest countdown runs and the user finishes the session
- **THEN** no countdown is shown and no sound comes

### Requirement: Screen stays on during a session
While the session screen of a running session is open, the phone's screen SHALL stay on.

#### Scenario: Between sets
- **WHEN** the running session is open and the user does not touch the phone for 3 minutes
- **THEN** the screen stays on

#### Scenario: Left the session
- **WHEN** the user leaves the session screen
- **THEN** the screen turns off as usual

### Requirement: Add exercise sheet
"Add exercise" on the session screen SHALL open a sheet listing the exercises that can be added (see "Change the exercises of a session") by name with their type colour, and a search field that narrows the list by name, ignoring case. Tapping one SHALL add it to the end of the session and close the sheet.

#### Scenario: Search
- **WHEN** the exercises Bench press, Pull-ups and Push-ups can be added and the user types "pu"
- **THEN** the sheet lists Pull-ups and Push-ups

### Requirement: Colour by exercise type
Each exercise type SHALL have its own colour from the theme (see visual-design, "Item colours"): strength, bodyweight, endurance and timed. It SHALL mark an exercise's card in a session with a stripe and its row in the exercise list with a dot, next to its name.

#### Scenario: Card stripe
- **WHEN** a session has Bench press (strength) and Hamstring stretch (timed)
- **THEN** their cards show stripes in the strength and the timed colour

### Requirement: Finish a session
Finishing a session SHALL set its end to the current time and write one log entry with the source "workout". The entry starts at the session's start and lasts the session's length in whole minutes (rounded, at least 1). Its note is the session's name and it links to the session's project and goal. When the session has a habit, finishing SHALL also check that habit for the current local date. A session can be finished without sets.

#### Scenario: Finish
- **WHEN** the session "Push day" of project "Strength block", started at 18:05, is finished at 19:10
- **THEN** it ends at 19:10 and a workout log entry at 18:05 of 65 minutes with the note "Push day" and the project "Strength block" exists

#### Scenario: Habit checked
- **WHEN** a session linked to the habit "Gym" is finished
- **THEN** "Gym" is checked for today

#### Scenario: Short session
- **WHEN** a session is finished 20 seconds after it started
- **THEN** its log entry lasts 1 minute

### Requirement: Discard a session
Discarding a running session SHALL ask for confirmation and then remove the session, its exercises and its sets, without a log entry or a habit check.

#### Scenario: Discard
- **WHEN** the user discards the running session and confirms
- **THEN** no session is running, no log entry was written and the Workouts screen offers starting a session again

### Requirement: Recent sessions
The Workouts screen SHALL list the 10 most recently started finished sessions, newest first, each with its name, date, time range and length. Tapping one SHALL open its summary (see exercise-history, "Session summary"), whose Edit opens it for editing.

#### Scenario: Listed after finishing
- **WHEN** the user finishes "Push day" on 2026-11-10 from 18:05 to 19:10
- **THEN** Recent sessions shows "Push day", 10-11-2026, 18:05–19:10 and 1 h 5 min at the top

#### Scenario: Open a recent session
- **WHEN** the user taps "Push day" in Recent sessions and then Edit
- **THEN** its summary opens first, and Edit opens the session for editing

### Requirement: Edit a finished session
A finished session SHALL be editable on the phone like a running one (name, exercises, sets), and also its start and end time. The end SHALL be after the start; otherwise the change is not saved and "End must be after start" is shown. Every change SHALL update its log entry's start, length and note.

#### Scenario: Correct the end
- **WHEN** the user changes the end of a session started at 18:05 from 21:00 to 19:10
- **THEN** its log entry lasts 65 minutes

#### Scenario: End before start
- **WHEN** the user sets the end of a session started at 18:05 to 17:50
- **THEN** the change is not saved and "End must be after start" is shown

### Requirement: Delete a session
Deleting a finished session SHALL ask for confirmation and remove the session, its exercises, its sets and its log entry. A habit check made when it was finished SHALL stay.

#### Scenario: Delete
- **WHEN** the user deletes the finished session "Push day" and confirms
- **THEN** it is not in Recent sessions and its log entry is gone

### Requirement: Exercise type locked once used
An exercise that has sets in a session that is not deleted SHALL keep its type and distance unit: the exercise form SHALL show them without letting them change, with the line "The type is fixed once the exercise has sets".

#### Scenario: Locked
- **WHEN** Run has a logged set and the user opens its form
- **THEN** the type and unit cannot be changed and the line is shown

#### Scenario: Not yet used
- **WHEN** Swim has no sets
- **THEN** its type can still be changed

### Requirement: Deleted exercises in sessions
A session SHALL keep showing an exercise that was deleted after it was added, with its name and sets. A deleted exercise SHALL NOT be offered for adding.

#### Scenario: Deleted after use
- **WHEN** Dips has sets in a finished session and is then deleted
- **THEN** the finished session still shows Dips with its sets

### Requirement: Session screen only in the phone layout
The session screen SHALL exist only in the phone layout. In a window 640 pixels or wider, its address SHALL lead to Home.

#### Scenario: Wide window
- **WHEN** a session's address is opened in a 1280 pixel wide window
- **THEN** Home is shown

### Requirement: Equipment of strength exercises
A strength exercise SHALL optionally have an equipment, chosen in its form: Barbell (with a bar weight in kg, 20 until changed, 5 to 50), Dumbbells or Machine. Without one it is "Other". Other types SHALL NOT offer it. For Dumbbells, the weight of a set is the weight of one dumbbell.

#### Scenario: Barbell
- **WHEN** the user picks Barbell for Bench press and saves
- **THEN** Bench press is a barbell exercise with a 20 kg bar

#### Scenario: Dumbbells
- **WHEN** the user picks Dumbbells for Incline press and saves
- **THEN** Incline press is a dumbbell exercise

#### Scenario: Not for bodyweight
- **WHEN** the user opens the form of Pull-ups
- **THEN** no equipment setting is offered

### Requirement: Session opens on its exercise list
Starting a session SHALL open its exercise list. The first exercise without sets SHALL be highlighted, and a button "Start with <exercise>" SHALL open it in the focus view. Tapping any exercise SHALL open it in the focus view, in any order.

#### Scenario: Start from a workout
- **WHEN** the user starts "Push day" (Bench press, Overhead press, Dips)
- **THEN** the exercise list opens with Bench press highlighted and "Start with Bench press"

#### Scenario: Any order
- **WHEN** the user taps Dips in the list of a new session
- **THEN** Dips opens in the focus view

### Requirement: Session exercise list
The exercise list SHALL show each exercise with its target or last time and its progress as "<logged work sets>/<planned sets>". An exercise whose work sets reach its planned sets is done: it SHALL be shown collapsed with a check and its sets. The exercise logged most recently, while not done, SHALL be shown expanded with its set rows. Superset groups SHALL be shown together. The header SHALL count all logged work sets against all planned sets; the logged work sets of an exercise without planned sets SHALL count as planned too.

#### Scenario: Done collapsed
- **WHEN** Bench press (4 × 6–8) has four logged work sets
- **THEN** the list shows Bench press collapsed with a check, its sets and "4/4"

#### Scenario: Bodyweight progress
- **WHEN** Pull-ups (3 × 8–12) has one logged set
- **THEN** the list shows Pull-ups with "1/3"

#### Scenario: Header count
- **WHEN** a session plans 16 sets and 4 are logged
- **THEN** the header shows "4 of 16 sets"

#### Scenario: Header count with an unplanned exercise
- **WHEN** all 4 planned sets are logged and the user adds Dips, which has no target and no last time, and logs one set
- **THEN** the header shows "5 of 5 sets"

### Requirement: Focus view
The focus view SHALL show one exercise of the session:
- its name, type and target, and the progression hint (see workout-plans)
- a strip with one cell per set: done, current or planned
- large steppers for the current set's values with a big Done button that logs them
- "Up next"
- a button back to the exercise list

Its values SHALL come from the current row's suggestion.

#### Scenario: Strength set
- **WHEN** Bench press is open with the suggestion 62.5 kg × 6 and the user taps Done
- **THEN** the set 6 × 62.5 kg is logged and the strip shows set 1 as done

#### Scenario: Steppers
- **WHEN** the user taps + on the weight of Bench press once and + on the reps twice
- **THEN** the values show 65 kg and 8 reps

#### Scenario: Back to the list
- **WHEN** the user taps the list button
- **THEN** the exercise list is shown

### Requirement: Bodyweight in the focus view
For a bodyweight exercise the focus view SHALL show only the reps stepper with quick-pick rep buttons around the suggestion. It SHALL show an added weight stepper (steps of 2.5 kg, minus for assistance) only when the suggestion has an added weight or the user taps "Add weight or assistance". The last set of a target to failure SHALL be labelled "to failure".

#### Scenario: Reps only
- **WHEN** Pull-ups are open with the suggestion 11 reps without added weight
- **THEN** the focus view shows the reps 11, quick-pick buttons, "Add weight or assistance", and no weight stepper

#### Scenario: Carried-over added weight
- **WHEN** Dips are open with the suggestion 11 reps at +10 kg
- **THEN** the added weight stepper shows +10 kg

#### Scenario: Assistance
- **WHEN** the user taps "Add weight or assistance" for Pull-ups and taps − twice
- **THEN** the added weight shows −5 kg and Done logs the set at −5 kg

### Requirement: Exercise done card
When an exercise's logged work sets reach its planned sets, the focus view SHALL show a done card with its sets, the comparison with last time (see exercise-history), "Next in plan", "Choose another" and "One more set". "Next in plan" opens the next exercise after it, in session order, that is not done. "Choose another" opens the exercise list, and "One more set" adds an open row. When every exercise is done, the card SHALL offer Finish instead of "Next in plan".

#### Scenario: Next in plan
- **WHEN** the fourth of 4 × 6–8 Bench press sets is logged and Overhead press is not done
- **THEN** the done card shows "Next in plan: Overhead press", and tapping it opens Overhead press

#### Scenario: Bodyweight done
- **WHEN** the third of 3 × 8–12 Pull-ups sets is logged
- **THEN** the done card shows Pull-ups' three sets

#### Scenario: All done
- **WHEN** the last planned set of the session is logged
- **THEN** the done card offers Finish

### Requirement: Value sheet
Tapping a value in the focus view or a set row SHALL open a sheet with the value large, its own keypad (digits, a decimal point for weights, delete) instead of the phone's keyboard, and OK. For weights it SHALL also offer −5, −2.5, +2.5 and +5. "Same for all sets" SHALL apply the value to all planned rows of the exercise. A bodyweight added weight SHALL also allow a minus sign.

#### Scenario: Type a weight
- **WHEN** the user taps the weight of Bench press, types 6, 5 and OK
- **THEN** the current set's weight is 65 kg

#### Scenario: Same for all sets
- **WHEN** the user sets 65 kg and taps "Same for all sets"
- **THEN** every planned row of Bench press suggests 65 kg

#### Scenario: Assisted value
- **WHEN** the user types −15 as the added weight of Assisted dips
- **THEN** the current set's added weight is −15 kg

### Requirement: Plates per side
For a barbell exercise, the value sheet SHALL show the plates per side for the weight: the weight minus the bar, halved, made of 25, 20, 15, 10, 5, 2.5 and 1.25 kg plates, largest first. A weight that the plates cannot make, or that is below the bar, SHALL show no plates.

#### Scenario: Plates
- **WHEN** the weight of Bench press (20 kg bar) is 62.5 kg
- **THEN** the sheet shows "Each side: 20 + 1.25"

#### Scenario: Just the bar
- **WHEN** the weight of Bench press is 20 kg
- **THEN** the sheet shows the bar without plates and "Just the bar"

### Requirement: Dumbbell picture
For a dumbbell exercise, the value sheet SHALL show two dumbbells whose discs grow with the weight, with "2 × <weight>" and the total in both hands.

#### Scenario: Pair
- **WHEN** the weight of Incline press (dumbbells) is 22.5 kg
- **THEN** the sheet shows two dumbbells, "2 × 22.5 kg" and "45 kg in your hands"

### Requirement: Weight stack picture
For a machine exercise, the value sheet SHALL show a weight stack of 16 plates of 5 kg each, or 10 kg each above 80 kg. The plates up to the weight are highlighted, and the pin sits under the last of them, with "Pin at plate <n>". A remainder SHALL be shown as an add-on plate. A weight below one plate SHALL show the stack without a pin.

#### Scenario: Pin
- **WHEN** the weight of Leg press machine is 45 kg
- **THEN** the sheet shows the pin under plate 9 and "Pin at plate 9"

#### Scenario: Add-on
- **WHEN** the weight is 47.5 kg
- **THEN** the sheet shows "Pin at plate 9 + add-on"

#### Scenario: Heavy stack
- **WHEN** the weight is 90 kg
- **THEN** the plates are 10 kg each and the sheet shows "Pin at plate 9"

### Requirement: Weight comparison
For a strength exercise without equipment, and for a positive added weight of a bodyweight exercise, the value sheet SHALL compare the weight with a thing, just for fun. The thing is the heaviest one from this list not heavier than the weight:
- car 1200 kg
- motorbike 200 kg
- giant panda 100 kg
- washing machine 70 kg
- Labrador 30 kg
- microwave 15 kg
- bike 10 kg
- cat 4.5 kg
- milk carton 1 kg

The sheet shows "≈ <weight ÷ its weight, one decimal> <thing>" with that many icons of it. Under 1 kg, plain bodyweight and assisted sets SHALL show no comparison.

#### Scenario: Labradors
- **WHEN** the weight of Cable fly (no equipment) is 62.5 kg
- **THEN** the sheet shows "≈ 2.1 Labradors"

#### Scenario: Weighted dips
- **WHEN** the added weight of Dips is +12.5 kg
- **THEN** the sheet shows "≈ 1.3 bikes"

#### Scenario: Exactly one
- **WHEN** the weight is 4.5 kg
- **THEN** the sheet shows "≈ 1 cat"

#### Scenario: Assisted
- **WHEN** the added weight of Assisted dips is −15 kg
- **THEN** the sheet shows no comparison

### Requirement: Warm-up sets in a session
An exercise whose target has warm-up sets SHALL show warm-up rows, marked W1, W2 …, before its work sets. They suggest the bottom of the rep range and a share of the first work set's suggested weight, rounded down to 2.5 kg: 50 % for one warm-up, 50 % and 75 % for two, 40 %, 60 % and 80 % for three. Logged warm-ups SHALL be marked as warm-ups. They do not count as work sets or toward the planned sets, and do not start a rest countdown.

#### Scenario: Two warm-ups
- **WHEN** Bench press (4 × 6–8, 2 warm-ups) suggests 62.5 kg
- **THEN** W1 suggests 6 × 30 kg and W2 6 × 45 kg before set 1

#### Scenario: Not a work set
- **WHEN** the user logs W1 of Bench press
- **THEN** the list still shows "0/4" for Bench press and no rest countdown starts

### Requirement: Finish confirmation
Finish SHALL open a confirmation. It SHALL name the exercises without sets, saying they are left out of the session. When the session started from a workout that still exists, it SHALL offer "Add to plan" for each exercise added during the session that has sets (off until ticked). Confirming finishes the session (see "Finish a session"). It leaves out the exercises without sets, adds the ticked exercises to the end of the workout without a target, and opens the summary (see exercise-history).

#### Scenario: Exercises left out
- **WHEN** the user finishes "Push day" with Cable fly and Chest stretch without sets
- **THEN** the confirmation names them, and after Finish the session has neither and "Push day" still has both

#### Scenario: Add to plan
- **WHEN** the user added Push-ups during the session, logged sets, ticks "Add to plan" and finishes
- **THEN** "Push day" has Push-ups at its end

#### Scenario: Summary follows
- **WHEN** the user confirms Finish
- **THEN** the session's summary opens

### Requirement: Choosing exercises for a workout
The workout form's "Add exercise" SHALL open a sheet with a search field, "New exercise", and the exercises not yet in the workout, each with its name and type. Tapping a row SHALL tick or untick it, ticks SHALL stay while searching, and one button SHALL add the ticked exercises to the end of the list in the order they were ticked. The search field SHALL NOT take the focus by itself. "New exercise" SHALL open the exercise form, with the search text as its name when nothing matches; the created exercise SHALL come back ticked.

#### Scenario: Several at once
- **WHEN** the user ticks Bench press, Dips and Plank and taps "Add 3 exercises"
- **THEN** the three are added to the workout in that order

#### Scenario: New exercise from the search
- **WHEN** the user searches "Ring row", nothing matches, and creates it through "New exercise" as bodyweight
- **THEN** the form starts with the name "Ring row" and the sheet shows Ring row ticked

#### Scenario: Nothing to choose
- **WHEN** every exercise is already in the workout
- **THEN** the sheet says so and still offers "New exercise"
