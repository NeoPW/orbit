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
In the workout form, an added exercise SHALL go to the end of the list, and each exercise SHALL be movable one place up or down and removable.

#### Scenario: Move up
- **WHEN** the workout lists Bench press, Overhead press, Dips and the user moves Dips up and saves
- **THEN** the workout's exercises are Bench press, Dips, Overhead press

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
The phone SHALL have a Workouts screen with the running session (if any), then the sections Workouts, Recent sessions and Exercises. Workouts and Exercises are sorted by name, and each has a button that opens the form for a new one. A workout row SHALL show its name and its exercises' names, plus a start button when no session runs; an exercise row SHALL show its name and type. While no session runs, the screen SHALL also offer starting an empty session. Tapping a workout or exercise row SHALL open its form, which also offers deleting it after confirmation.

#### Scenario: Empty screen
- **WHEN** no exercises and no workouts exist and the user opens the Workouts screen
- **THEN** each section shows an icon, a short line and the button that creates the first one

#### Scenario: Edit an exercise
- **WHEN** the user taps the exercise row "Bench press"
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
In a session the user SHALL be able to add an exercise (to the end; only exercises not yet in the session and not deleted are offered), move an exercise up or down, replace an exercise that has no sets with another one in its place, and remove an exercise. Removing an exercise that has sets SHALL ask for confirmation and delete its sets. These changes SHALL NOT change the workout the session started from.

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
The user SHALL be able to log sets for each exercise of a session, in order, through its set rows (see "Set rows"), and edit or delete a logged set by tapping it. A strength set SHALL have reps (a whole number of at least 1) and a weight in kg (at least 0, decimals allowed). A bodyweight set SHALL have reps. An endurance set SHALL have a distance in the exercise's unit (more than 0, decimals allowed) and a duration as `m:ss` or `h:mm:ss` (more than 0). An invalid set SHALL NOT be logged and its row shows the error.

#### Scenario: Strength set
- **WHEN** the user logs 8 reps at 60 kg for Bench press
- **THEN** Bench press lists the set "8 × 60 kg"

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
For each exercise of a session, "last time" SHALL be its sets in the most recently started finished session, other than this one, that has sets for it, in any workout. Each set row SHALL show last time's set at its position, and the date of that session SHALL be shown with the exercise. A planned row SHALL suggest last time's set at its position; the open row after them SHALL suggest this session's last logged set of the exercise, else last time's last set; without any of them it is empty.

#### Scenario: Prefill the first set
- **WHEN** last time Bench press had 8 × 60 kg and 6 × 62.5 kg, and no set is logged yet in this session
- **THEN** the first row suggests 8 reps and 60 kg, the second 6 reps and 62.5 kg, and last time's sets are shown in their rows

#### Scenario: Prefill past last time's sets
- **WHEN** last time had two sets, and three sets of 8 × 60 kg are already logged in this session
- **THEN** the open row suggests 8 reps and 60 kg (this session's last set)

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
Each exercise of a session SHALL list its sets as rows with the set's number, last time's set at that position (see "Last time") and the set's values. Logged sets SHALL be shown as done. Last time's sets beyond the logged ones SHALL follow as planned rows, then always one open row. A suggested value SHALL look muted until the user changes it. Checking a planned or open row SHALL log its shown values as the next set.

#### Scenario: One tap per set
- **WHEN** last time Bench press had 8 × 60 kg and 6 × 62.5 kg and the user checks the first row without changing it
- **THEN** the set 8 × 60 kg is logged and the first row is shown as done

#### Scenario: Changed value
- **WHEN** the user changes the weight of a planned row from 60 to 62.5
- **THEN** 62.5 is shown in the normal text colour and the reps stay muted

#### Scenario: More sets than last time
- **WHEN** last time had two sets and both are logged in this session
- **THEN** an open row for the third set is shown

### Requirement: Rest timer
Logging a set of an exercise that is not timed SHALL start a rest countdown of the exercise's rest time (90 seconds until changed), shown in a bar above the bottom navigation with the time left, −15 s, +15 s and Skip. Changing the time SHALL also store it as that exercise's rest time (15 seconds to 10 minutes). At zero the app SHALL play a sound and vibrate, and the bar SHALL close. Logging another set SHALL start the countdown again.

#### Scenario: Starts after a set
- **WHEN** the user logs a set of Bench press, whose rest time is 90 seconds
- **THEN** the rest bar counts down from 1:30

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
The Workouts screen SHALL list the 10 most recently started finished sessions, newest first, each with its name, date, time range and length. Tapping one SHALL open it for editing.

#### Scenario: Listed after finishing
- **WHEN** the user finishes "Push day" on 2026-11-10 from 18:05 to 19:10
- **THEN** Recent sessions shows "Push day", 10-11-2026, 18:05–19:10 and 1 h 5 min at the top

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
