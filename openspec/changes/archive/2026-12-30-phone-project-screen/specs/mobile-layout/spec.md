## ADDED Requirements

### Requirement: Navigation on the project screen
The phone SHALL offer the project screen (see project-detail), and the bottom navigation SHALL stay visible there with "Home" marked as current. A goal SHALL be shown on the phone as text without a link, also in a task's details.

#### Scenario: Home is marked
- **WHEN** a project screen is open on the phone
- **THEN** the bottom navigation is shown with "Home" marked as current

#### Scenario: Task of a goal
- **WHEN** the user opens a task assigned to the goal "Get job" on the phone
- **THEN** "Get job" is shown as text and cannot be tapped

## MODIFIED Requirements

### Requirement: Screens on the phone
The phone SHALL offer Home, Today (see day-timeline), Workouts (see workouts), Settings with the sync panel, the task screen (opened from a task), the project screen (opened from a task or a project reminder) and focus mode. Plan, the weekly review, Stats and the goal page SHALL NOT be reachable from the phone's navigation.

#### Scenario: No Plan on the phone
- **WHEN** the bottom navigation is shown
- **THEN** it has no entry for Plan, Review or Stats

#### Scenario: Open Workouts
- **WHEN** the user taps "Workouts" in the bottom navigation
- **THEN** the Workouts screen opens and "Workouts" is marked as current

#### Scenario: Connect to the server
- **WHEN** the user opens Settings on the phone, enters the server address and the device token and connects
- **THEN** the sync starts and the phone shows the same tasks as the desktop after it finishes
