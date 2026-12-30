## ADDED Requirements

### Requirement: Compact focus panel on the phone
On the phone Home's idle focus panel SHALL have no "Focus" heading and SHALL show the field, with "What are you working on?" as its placeholder and accessible name, and Start as an icon button on one line; the keyboard's Enter key SHALL be labelled "go". The buttons of a running session SHALL share one row, with "Focus mode" as an icon button.

#### Scenario: Idle panel
- **WHEN** Home is shown on the phone without a session
- **THEN** the field and Start are on one line and no "Focus" heading is shown

#### Scenario: Running session
- **WHEN** a session is running on the phone
- **THEN** Pause, Complete and "Focus mode" are in one row

### Requirement: Today's note on the phone
On the phone an empty "Today's note" that is not being edited SHALL be a single row reading "Today's note" and "Add a note"; tapping it SHALL open the text field in place with the cursor in it. A note with text SHALL be shown formatted at its natural height.

#### Scenario: Tap the empty note
- **WHEN** today has no note and the user taps the "Today's note" row
- **THEN** the text field opens with the cursor in it and the on-screen keyboard is shown

#### Scenario: Leave it empty
- **WHEN** the user leaves the text field without typing
- **THEN** the note is one row again
