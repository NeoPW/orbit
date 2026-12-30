## ADDED Requirements

### Requirement: Pressed state on touch
On a touch device, pressing a row, tile or button SHALL light up the whole of it softly after a short delay and fade out on release, so that a quick tap or the start of a scroll does not flash,, in place of the system's tap highlight. A list row that opens an item SHALL light up as a whole when its open area is pressed, and SHALL NOT when its checkbox or a trailing button is pressed. No hover style SHALL remain after a tap.

#### Scenario: Press a task row
- **WHEN** the user presses the title of a task row on the phone
- **THEN** the whole row is lit and no other highlight is drawn over it

#### Scenario: Press the checkbox
- **WHEN** the user presses the checkbox of a task row
- **THEN** the row is not lit

#### Scenario: After the tap
- **WHEN** the user lifts the finger
- **THEN** the pressed and hover colours are gone

### Requirement: No mouse aids on touch
On a touch device the app SHALL NOT show tooltips, and the labels of controls, rows and navigation SHALL NOT be selectable; notes and text fields SHALL stay selectable. On the phone, text areas SHALL NOT have a resize handle.

#### Scenario: Tap an icon button
- **WHEN** the user taps an icon button that has a tooltip
- **THEN** no tooltip appears

#### Scenario: Long press on a row
- **WHEN** the user holds a finger on a task's title
- **THEN** no text is selected

## MODIFIED Requirements

### Requirement: Visible keyboard focus
Every interactive element SHALL show a clearly visible focus indicator when it is reached with the keyboard, and none when it is clicked with the pointer or tapped, also when the app moves the focus to it after a touch. Text fields SHALL show their focus border however they are focused.

#### Scenario: Tab through the sidebar
- **WHEN** the user presses Tab until a sidebar entry has focus
- **THEN** that entry shows a focus ring

#### Scenario: Click
- **WHEN** the user clicks a button
- **THEN** no focus ring is shown on it

#### Scenario: Closing a sheet on the phone
- **WHEN** the user taps to open a sheet, types in it and closes it by touch
- **THEN** the button that gets the focus back shows no focus ring
