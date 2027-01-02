## MODIFIED Requirements

### Requirement: App icon and loading screen
The app icon SHALL be two crossed, tapered rings woven over and under each other, in the app's indigo and off-white, on a dark rounded tile in the colours of the app's ground. It SHALL be used as the desktop app icon, the web icon, and the Android launcher icon (round, legacy and adaptive). The Android status-bar notification icon SHALL be a single-colour version of the crossed rings. While the app loads, the desktop window and the browser page SHALL show the app's dark ground with the icon instead of a white screen.

#### Scenario: Desktop start
- **WHEN** the desktop app is started
- **THEN** the window is dark with the icon until the app is drawn, not white

#### Scenario: Web loading
- **WHEN** the web app is loading
- **THEN** the page shows the app's dark ground and the icon until the app is drawn

#### Scenario: Android launcher
- **WHEN** the Android app is installed
- **THEN** the launcher shows the crossed rings on the dark ground, inside the adaptive icon's safe zone

### Requirement: Visible keyboard focus
Every interactive element SHALL show a clearly visible focus indicator when it is reached with the keyboard, and none when it is clicked with the pointer or tapped, also when the app moves the focus to it after a touch. Text fields SHALL show their focus border however they are focused.

#### Scenario: Tab through the dock
- **WHEN** the user presses Tab until a dock entry has focus
- **THEN** that entry shows a focus ring

#### Scenario: Click
- **WHEN** the user clicks a button
- **THEN** no focus ring is shown on it

#### Scenario: Closing a sheet on the phone
- **WHEN** the user taps to open a sheet, types in it and closes it by touch
- **THEN** the button that gets the focus back shows no focus ring

### Requirement: Colour themes
The app SHALL offer five dark colour themes: Slate, Forest, Ember, Plum and Graphite. A theme SHALL define the ground, surfaces, border, text, accent, overdue and soon colours, the two levels of item colours (see "Item colours") and the eight project colours of older items; layout, type, spacing and radii SHALL be identical in every theme. The user SHALL be able to switch themes at any time, from Settings and the command palette, with the change visible at once on every screen. The choice SHALL be kept on the device, and the app SHALL start in it, without first showing another theme. Slate SHALL be the default.

#### Scenario: Switch live
- **WHEN** the user runs "Theme: Forest" in the command palette on Plan
- **THEN** Plan is shown in the Forest colours at once, with the same layout

#### Scenario: Kept across restarts
- **WHEN** the user chooses Ember and restarts the app
- **THEN** the app starts in Ember without showing Slate first

#### Scenario: Default
- **WHEN** the app starts on a new installation
- **THEN** it uses Slate

#### Scenario: Contrast in every theme
- **WHEN** any theme is used
- **THEN** text and muted text meet 4.5:1 on its surfaces, and every item colour (each hue at both levels) and each older project colour meets 3:1 on them
