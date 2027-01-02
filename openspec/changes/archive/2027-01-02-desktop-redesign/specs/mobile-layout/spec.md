## MODIFIED Requirements

### Requirement: Phone layout
Below 640 pixels window width the app SHALL show a single column with a bottom navigation of four entries, Home, Today, Workouts and Settings, the current one marked, instead of the dock. Content SHALL stay clear of the system bars and display cutouts (safe areas), and the page SHALL NOT scroll horizontally. At 640 pixels and wider the desktop layout SHALL be used unchanged.

#### Scenario: Narrow window
- **WHEN** the app is shown in a 390 pixel wide window
- **THEN** the bottom navigation with Home, Today, Workouts and Settings is shown and the dock is not

#### Scenario: Wide window
- **WHEN** the app is shown in a 1280 pixel wide window
- **THEN** the dock is shown and the bottom navigation is not

#### Scenario: Switch screen
- **WHEN** the user taps "Today" in the bottom navigation
- **THEN** the Today screen opens and "Today" is marked as current

#### Scenario: Focus mode without navigation
- **WHEN** a focus session is open in focus mode on the phone
- **THEN** the bottom navigation is not shown

### Requirement: Compact focus panel on the phone
On the phone Home's idle focus panel SHALL have no "Focus" heading and SHALL show the field, with "What are you working on?" as its placeholder and accessible name, and Start as an icon button on one line; the keyboard's Enter key SHALL be labelled "go". The buttons of a session, running or paused, SHALL share one row, with End and "Focus mode" as icon buttons.

#### Scenario: Idle panel
- **WHEN** Home is shown on the phone without a session
- **THEN** the field and Start are on one line and no "Focus" heading is shown

#### Scenario: Running session
- **WHEN** a session is running on the phone
- **THEN** Pause, Complete, End and "Focus mode" are in one row inside the panel, also at a width of 360 px
