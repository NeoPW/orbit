# dock Specification

## Purpose

The desktop's navigation: an upright dock at the left edge with the destinations, search, a menu to create items, and the focus session or a launcher that starts one, on every screen.

## Requirements

### Requirement: Dock navigation
At a window width of 640 pixels or more the app SHALL show its navigation as an upright dock of icons in a slim column at the left edge, vertically centred and covering no content: Home, Plan, Review, Stats and Settings, then Search and New, then the focus session or the button that starts one. Each icon SHALL have its label as accessible name and, with its shortcut, as a tooltip beside the dock. The current destination SHALL be marked. Focus mode SHALL hide the dock.

#### Scenario: Dock in any desktop window
- **WHEN** the window is 1280 or 700 pixels wide
- **THEN** the dock shows the same icons without labels, and hovering the Plan icon shows "Plan (Shift+P)" beside it

#### Scenario: Keyboard
- **WHEN** the user moves through the dock with Tab and presses Enter on Review
- **THEN** the Review screen is shown and Review is marked

#### Scenario: Resize keeps the destination
- **WHEN** Plan is selected and the window is resized from 1280 to 700 pixels
- **THEN** Plan remains marked and its screen remains visible

### Requirement: Search and New in the dock
Search SHALL open the command palette. New SHALL open a menu with Task, Project, Goal, Habit and Log work, each opening its form in a sheet over the current screen.

#### Scenario: Search
- **WHEN** the user clicks Search in the dock on Stats
- **THEN** the command palette opens over Stats

#### Scenario: New project from Review
- **WHEN** the user chooses "New" → "Project" in the dock on Review
- **THEN** the project form opens in a sheet over Review

### Requirement: Start focus from the dock
Without a session the dock SHALL show "Start focus", which opens a launcher beside the dock with the first 4 To do tasks and the field "What are you working on?" with Start, working as Home's focus field does (see work-timer, "Start with a new task"). Choosing a task or suggestion, or Start, SHALL start the session. `Esc`, a click outside and moving the focus out SHALL close the launcher; after `Esc` the focus SHALL return to the button. While a session is paused, the same launcher SHALL be offered as "Focus on something else".

#### Scenario: Start the next task
- **WHEN** To do starts with "Book venue" and the user opens the launcher on Review and clicks "Book venue"
- **THEN** a session for "Book venue" starts and focus mode opens

#### Scenario: Start something new
- **WHEN** the user types "Call the bank" in the launcher and presses Start
- **THEN** the task "Call the bank" is created and a session for it starts

#### Scenario: At most four tasks
- **WHEN** To do has 6 tasks
- **THEN** the launcher lists the first 4, in To do order

#### Scenario: Something else while paused
- **WHEN** a session for "Thesis" is paused and the user starts "Book venue" from the launcher
- **THEN** the session for "Thesis" ends as in work-timer, "One timer at a time", and one for "Book venue" runs

### Requirement: Session in the dock
While a session exists, the dock SHALL show on every screen its worked time, overtime, the share of its time limit as a line, Pause or Resume, Complete and End, in the colour of its project; a paused session SHALL be marked as paused. The tooltip of the time SHALL name what the session is for, and clicking the time SHALL open focus mode. The buttons SHALL work as in Home's focus panel (see work-timer). Their tooltips SHALL name the keys only on Home, where those keys work.

#### Scenario: Pause from Plan
- **WHEN** a session runs and the user clicks Pause in the dock on Plan
- **THEN** the session is paused, its stretch is logged and Plan stays shown

#### Scenario: End from the dock
- **WHEN** a session for the task "Book venue" runs and the user clicks End in the dock on Plan
- **THEN** its stretch is logged, "Book venue" stays open and the dock shows "Start focus"

#### Scenario: Overtime
- **WHEN** a session with a 30-minute limit has 32 minutes and 10 seconds worked
- **THEN** the dock shows "32:10", "+2:10" and a full limit line

#### Scenario: Open focus mode
- **WHEN** the user clicks the time in the dock
- **THEN** focus mode opens for the session
