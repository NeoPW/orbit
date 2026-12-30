## MODIFIED Requirements

### Requirement: Open from a notification
Clicking a notification SHALL show the window and open the related screen: Home for a habit reminder, the task page for a task reminder, the project detail for a project reminder, the guided weekly review for the review reminder, and focus mode for the end of a focus session. On the phone, tapping a notification SHALL open the app with:
- Home for a habit reminder
- the task popup over Home for a task reminder
- the project screen over Home, so that Back leads to Home, for a project reminder
- focus mode for the end of a focus session and for the ongoing focus notification

#### Scenario: Click a task reminder
- **WHEN** the user clicks the reminder of the task "Book venue" while the window is in the tray
- **THEN** the window is shown with the task page of "Book venue"

#### Scenario: Click the weekly review reminder
- **WHEN** the user clicks the weekly review reminder
- **THEN** the guided weekly review opens

#### Scenario: Tap a task reminder on the phone
- **WHEN** the user taps the reminder of the task "Book venue" on the phone while the app is closed
- **THEN** the app opens on Home with the task popup of "Book venue"

#### Scenario: Tap a project reminder on the phone
- **WHEN** the user taps the reminder of the project "Create app" on the phone and then goes back
- **THEN** the screen of "Create app" opens and Back leads to Home
