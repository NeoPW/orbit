## ADDED Requirements

### Requirement: Back on the phone
In the Android app, the system's Back button and gesture SHALL first close the topmost open sheet, menu, dialog or picker. With nothing open it SHALL go up one screen: from the focus view of an exercise to the session's exercise list, and from another detail screen to the screen it was opened from, or to its parent when it was opened directly. From Today, Workouts and Settings it SHALL go to Home, without going through the tabs visited before. From Home it SHALL put the app in the background without ending it.

#### Scenario: Close what is open
- **WHEN** a form is open over Home and the user presses Back
- **THEN** the form closes and Home stays shown

#### Scenario: Leave the focus view
- **WHEN** the user presses Back on the focus view of an exercise, also after moving to another exercise there
- **THEN** the session's exercise list is shown

#### Scenario: Tabs are not retraced
- **WHEN** the user switches from Home to Today, Workouts and Settings and presses Back
- **THEN** Home is shown, and another Back puts the app in the background

#### Scenario: Return to the running app
- **WHEN** the user presses Back on Home and opens Orbit again
- **THEN** the app is shown as it was left, without starting anew

### Requirement: Back after a workout
On the summary of a workout that was just finished, Back SHALL go to Workouts, not to the finished session's screen. A summary opened from the exercise history or from Workouts SHALL return there, also after its session was edited and left with Back.

#### Scenario: After finishing
- **WHEN** the user finishes a workout and presses Back on the summary
- **THEN** Workouts is shown

#### Scenario: Back from editing
- **WHEN** the user opens a summary from the recent sessions, taps "Edit" and presses Back
- **THEN** the summary is shown, and another Back shows Workouts

### Requirement: Screen changes on the phone
On the phone, a detail screen SHALL slide in when opened and slide back when left, and switching tabs SHALL fade briefly. The previous screen SHALL stay visible until the new one shows its data at its scroll position (at most 400 ms), so that no empty or half-loaded screen flashes in between. With reduced motion the screen SHALL change without animation. A detail screen SHALL open at the top. Going back to a screen, and returning to a tab, SHALL restore its scroll position.

#### Scenario: Return to a scrolled tab
- **WHEN** the user scrolls down on Home, opens Settings and returns to Home
- **THEN** Home is scrolled to where it was

#### Scenario: Back to a scrolled screen
- **WHEN** the user scrolls down on Workouts, opens an exercise's history and presses Back
- **THEN** the history opened at the top and Workouts is scrolled to where it was

#### Scenario: Reduced motion
- **WHEN** the system asks for reduced motion and the user opens a detail screen
- **THEN** it appears without sliding

### Requirement: Top bar of detail screens
The exercise history SHALL have a top bar with a "Back" button, its title and its actions, which stays at the top while the screen scrolls.

#### Scenario: Back from the top bar
- **WHEN** the user taps "Back" on an exercise's history opened from Workouts
- **THEN** Workouts is shown
