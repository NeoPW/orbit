## MODIFIED Requirements

### Requirement: Settings screen
The app SHALL provide a Settings screen, reachable from the Settings entry of the navigation, with these sections:
- **Appearance:** the colour themes.
- **Reminders:** the reminders switch, the default reminder time, the review day and time and the deadline lead time, with their current values.
- **Review:** the weekly hour target.
- **Sync** (see account and sync).

On the phone the sections are groups of rows (see "Settings rows on the phone").

The Space images entry SHALL be added when the space background exists.

#### Scenario: Open settings
- **WHEN** the user selects Settings in the navigation on the desktop
- **THEN** the colour themes, the reminders switch, the default reminder time, the review day and time, the deadline lead time, the weekly hour target and the "Sync" section are shown

#### Scenario: From Home and Review
- **WHEN** the user selects Settings while on Home or on Review
- **THEN** the Settings screen opens, and going back returns to that destination

### Requirement: Colour theme setting
The Appearance section SHALL show the five themes (see visual-design, "Colour themes") as swatches with their names, mark the current one, and apply a chosen theme at once. On the phone they SHALL be listed in the sheet that the Theme row opens. The choice SHALL be stored on the device only, SHALL survive a restart and SHALL NOT be part of synced data.

#### Scenario: Choose a theme
- **WHEN** the user chooses Plum in Settings
- **THEN** Plum is marked as chosen and the whole app is shown in Plum

#### Scenario: Not synced
- **WHEN** the user chooses Plum on the desktop
- **THEN** the browser on another device keeps its own theme after syncing

## ADDED Requirements

### Requirement: Settings rows on the phone
On the phone Settings SHALL show each section as a group of rows with a small heading. A row SHALL be at least 56 pixels high, tappable as a whole, with a label, at most one line of description, and its current value or a switch at the right; an unset value SHALL be left out. Theme, the review day, the times, the lead time, the weekly hour target and Sync SHALL open in a sheet, with the same validation and saving as on the desktop. The Sync row SHALL show whether the device is connected and the last successful sync; its sheet holds the sync status and actions, or the connect form.

#### Scenario: Switch row
- **WHEN** the user taps the label of the "Reminders" row
- **THEN** reminders are switched

#### Scenario: Value in a sheet
- **WHEN** the user taps "Deadline lead time" and enters 3
- **THEN** the lead time is saved and the row shows "3 days"

#### Scenario: Not connected
- **WHEN** the device is not connected and the user taps the Sync row
- **THEN** the connect form opens in a sheet

### Requirement: Failed sync at the top of Settings on the phone
On the phone, while the last sync of a connected device failed, the first row of Settings SHALL say so with the reason and SHALL open the sync details.

#### Scenario: Token refused
- **WHEN** the last sync failed because the token was refused and the user opens Settings
- **THEN** the first row says "Sync failed: token refused", and tapping it opens the sync details
