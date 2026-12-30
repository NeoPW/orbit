## ADDED Requirements

### Requirement: Date fields on the phone
On the phone a date field SHALL be a button showing the date or "No date" that opens a calendar (Monday first, days at least 44 pixels) in a bottom sheet, with the shortcuts "Today" and "Tomorrow", and "No date" when the field has a value and may be empty. A choice SHALL set the date and close the sheet, and counts as a change of the form.

#### Scenario: Shortcut
- **WHEN** the user opens "Due date" in the task sheet and taps "Tomorrow"
- **THEN** the sheet of the calendar closes and the field reads "Tomorrow"

#### Scenario: Required date
- **WHEN** the user opens the date of a finished workout
- **THEN** "No date" is not offered

### Requirement: Time fields on the phone
On the phone a time field SHALL be a button showing the time or "No time" that opens a bottom sheet with an hour wheel (00 to 23) and a minute wheel (00 to 59), starting at the field's value or else the current time, with "Set", and "Clear" when the field has a value and may be empty. Scrolling a wheel SHALL NOT drag the sheet closed, and each wheel SHALL work with the arrow keys.

#### Scenario: Set a time
- **WHEN** the user opens an empty time field, turns the wheels to 07 and 30 and taps "Set"
- **THEN** the field reads "07:30"

#### Scenario: Close without setting
- **WHEN** the user turns a wheel and then closes the sheet
- **THEN** the field keeps its value
