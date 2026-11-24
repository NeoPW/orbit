## ADDED Requirements

### Requirement: Workout timer alerts on Android
The Android app SHALL schedule the end of a rest countdown and each phase change of a timed exercise's run (see workouts, "Rest timer" and "Run a timed exercise") with the system like its other reminders (see "Reminders on Android"), without asking the server and whatever the reminders switch, so they come with the system sound while the phone is locked or the app is in the background. Skipping, changing, pausing or stopping a timer SHALL replace them.

#### Scenario: Locked during rest
- **WHEN** a rest countdown of 1:30 starts at 18:05:00 and the user locks the phone
- **THEN** a notification "Rest over" comes at 18:06:30

#### Scenario: Skipped
- **WHEN** the user skips the countdown
- **THEN** no notification comes for it

#### Scenario: Stretching in the pocket
- **WHEN** a run of "Hamstring stretch" (0:30 hold, 2 rounds, 0:10 switch) starts at 10:00:00 and the phone is locked
- **THEN** notifications come at 10:00:30 ("Switch"), 10:00:40 ("Hold") and 10:01:10 ("Hamstring stretch done")
