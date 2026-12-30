## MODIFIED Requirements

### Requirement: Project information
At 640 pixels and wider, the project detail SHALL start with a header showing the title, a status chip, the area chip and the deadline badge (marked when the effective deadline is inherited from the goal), followed by the description and the goal it serves in the goal's color. Tapping the goal SHALL open its page. Values that are not set SHALL be left out. An edit action in the top bar SHALL open the project's edit form. On the phone the header is as in "Project screen on the phone".

#### Scenario: Inherited deadline
- **WHEN** a project without own deadline serves a goal ending 2026-12-31
- **THEN** the detail shows a deadline badge for 31-12-2026 marked as inherited from the goal

#### Scenario: Open the goal
- **WHEN** the user clicks the goal "Get job" on the detail of "Create app" in a wide window
- **THEN** the goal page of "Get job" opens

#### Scenario: Edit
- **WHEN** the user uses the edit action and changes the deadline to 2026-12-01
- **THEN** the detail shows a deadline badge for 01-12-2026 after saving

### Requirement: Habits in detail
At 640 pixels and wider, the project detail SHALL list the habits linked to the project with their schedule summary and whether they are inactive, or "No habits". Tapping a habit SHALL open its edit form. The phone SHALL NOT list them on the project screen.

#### Scenario: Linked habit
- **WHEN** a habit "Run" with schedule "Mon, Wed, Fri" is linked to the project and its detail is open in a wide window
- **THEN** the detail lists "Run" with "Mon, Wed, Fri"

### Requirement: Log entries in detail
At 640 pixels and wider, the project detail SHALL list the project's log entries, most recent first (see work-log), or "Nothing logged yet", and SHALL offer a "Log work" action. The phone SHALL NOT list them or offer the action on the project screen.

#### Scenario: Newest first
- **WHEN** a project has log entries from Monday and Wednesday and its detail is open in a wide window
- **THEN** Wednesday's entry is listed first

## ADDED Requirements

### Requirement: Project screen on the phone
On the phone the project detail SHALL be one screen with a top bar with Back (to Home when the screen was opened directly) and a menu that offers "Edit" and, while the task list has a manual order, "Reset order". Below it SHALL come the whole title with the project's color as accent, the status chip, the deadline badge, the goal as plain text without a link, and the description, of which a long one is cut off with "More". Then SHALL come the open tasks with their count and "Add task", which preselects this project. The task rows SHALL NOT repeat the project's name. Weekly notes, habits, logged work and the area SHALL NOT be shown.

#### Scenario: Open a project
- **WHEN** the user opens the project "Create app", which serves the goal "Get job", on the phone
- **THEN** the screen shows its title, status, "Get job" as text and its open tasks with "Add task"

#### Scenario: Add a task
- **WHEN** the user taps "Add task" on the screen of "Create app"
- **THEN** the new task form opens with "Create app" preselected

#### Scenario: Reset the order
- **WHEN** the tasks have a manual order and the user chooses "Reset order" in the menu
- **THEN** the tasks are in their default order again

#### Scenario: Long description
- **WHEN** the description is longer than four lines and the user taps "More"
- **THEN** the whole description is shown

#### Scenario: Missing project on the phone
- **WHEN** the phone opens a project that was deleted
- **THEN** "Project not found" is shown with a way to Home
