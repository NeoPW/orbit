# Spec Delta

## MODIFIED Requirements

### Requirement: Workout timer alerts on Android
The Android app SHALL schedule the end of a rest countdown and each phase change of a timed exercise's run (see workouts, "Rest timer" and "Run a timed exercise") with the system like its other reminders (see "Reminders on Android"), without asking the server and whatever the reminders switch, so they come while the phone is locked or the app is in the background. They SHALL use a Workout channel that plays the alert sound and vibrates. Skipping, changing, pausing or stopping a timer SHALL replace them.

#### Scenario: Locked during rest
- **WHEN** a rest countdown of 1:30 starts at 18:05:00 and the user locks the phone
- **THEN** a notification "Rest over" comes at 18:06:30 with sound and vibration

#### Scenario: Skipped
- **WHEN** the user skips the countdown
- **THEN** no notification comes for it

#### Scenario: Stretching in the pocket
- **WHEN** a run of "Hamstring stretch" (0:30 hold, 2 rounds, 0:10 switch) starts at 10:00:00 and the phone is locked
- **THEN** notifications come at 10:00:30 ("Switch"), 10:00:40 ("Hold") and 10:01:10 ("Hamstring stretch done")

## ADDED Requirements

### Requirement: What the rest alert says
The rest alert SHALL be titled "Rest over — <exercise>, set <n>", naming the exercise and set that come next. Its text SHALL give that set's suggested values and last time's set at that position, or "to failure" for a last set to failure. Tapping it SHALL open the session's focus view on that exercise.

#### Scenario: Strength
- **WHEN** the rest after Bench press set 3 ends, set 4 suggests 8 × 62.5 kg and last time's set 4 was 8 × 60 kg
- **THEN** the alert reads "Rest over — Bench press, set 4" and "8 × 62.5 kg · last time 8 × 60 kg"

#### Scenario: Bodyweight to failure
- **WHEN** the rest after Pull-ups set 2 ends, set 3 goes to failure and last time's set 3 was 9 reps
- **THEN** the alert reads "Rest over — Pull-ups, set 3" and "to failure · last time 9 reps"

#### Scenario: Tap
- **WHEN** the user taps the alert for Bench press set 4
- **THEN** the app opens the focus view of Bench press on set 4

### Requirement: Ongoing workout notification on Android
While a workout session runs, the Android app SHALL show an ongoing, silent notification with the session's name and running time. During a rest countdown it SHALL add the countdown and what comes next, plus +15 s, Skip and Open. Tapping it SHALL open the session. Finishing or discarding the session SHALL remove it.

#### Scenario: Resting
- **WHEN** a session "Push day" runs, a rest countdown has 0:48 left and Overhead press comes next
- **THEN** the notification shows "Push day", the countdown at 0:48, "Overhead press next", and +15 s, Skip and Open

#### Scenario: Finished
- **WHEN** the user finishes the session
- **THEN** the ongoing workout notification is gone

### Requirement: Rest actions from the notification
+15 s and Skip in the ongoing workout notification SHALL work without opening the app. They update the countdown and the rest alert at once, and the app SHALL show the changed countdown when it is opened again. +15 s SHALL also store the longer rest time for the exercise, as in the app.

#### Scenario: More rest while locked
- **WHEN** a rest countdown ends at 18:06:30 and the user taps +15 s on the locked screen
- **THEN** the rest alert comes at 18:06:45, and the app shows the same countdown when opened

#### Scenario: Skip while locked
- **WHEN** the user taps Skip in the notification
- **THEN** no rest alert comes, and the app shows no countdown when opened
