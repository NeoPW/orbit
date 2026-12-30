## ADDED Requirements

### Requirement: Navigation on the project screen
The phone SHALL offer the project screen (see project-detail), and the bottom navigation SHALL stay visible there with "Home" marked as current. A goal SHALL be shown on the phone as text without a link, also in a task's details.

#### Scenario: Home is marked
- **WHEN** a project screen is open on the phone
- **THEN** the bottom navigation is shown with "Home" marked as current

#### Scenario: Task of a goal
- **WHEN** the user opens a task assigned to the goal "Get job" on the phone
- **THEN** "Get job" is shown as text and cannot be tapped
