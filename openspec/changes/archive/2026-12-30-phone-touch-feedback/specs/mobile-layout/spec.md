## ADDED Requirements

### Requirement: Haptic feedback
The Android app SHALL answer completing a task and checking a habit on Home with one very short vibration. A missing or failing vibrator SHALL be ignored, and other platforms SHALL NOT vibrate for them.

#### Scenario: Complete a task
- **WHEN** the user completes a task on the Android app
- **THEN** the phone vibrates briefly

#### Scenario: Uncheck a habit
- **WHEN** the user unchecks a habit on Home
- **THEN** the phone does not vibrate

#### Scenario: No vibrator
- **WHEN** vibrating fails
- **THEN** the task is completed and no error is shown

### Requirement: Docked rest bar
On the phone, the rest timer's bar SHALL sit directly above the bottom navigation, in the exercise list and in the focus view, whether the content is shorter or longer than the screen, without covering the end of the content.

#### Scenario: Short content
- **WHEN** a rest runs and the session's content is shorter than the screen
- **THEN** the bar is directly above the bottom navigation

#### Scenario: Long content
- **WHEN** a rest runs and the user scrolls to the end of a long session
- **THEN** the last content is visible above the bar
