## MODIFIED Requirements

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

### Requirement: Session name
The session screen SHALL show the session's name in its header (see "Session header"); tapping it SHALL let the user change it. An empty name SHALL NOT be saved; the previous name is kept.

#### Scenario: Rename
- **WHEN** the user renames the running session "Workout" to "Morning swim"
- **THEN** the session is named "Morning swim"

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

## ADDED Requirements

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
