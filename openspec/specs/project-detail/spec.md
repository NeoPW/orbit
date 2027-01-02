# project-detail Specification

## Purpose

Gives each project a detail screen to get back into it quickly: its fields and effective deadline, the next step and open tasks, its habits and logged work, and actions to change its status.

## Requirements

### Requirement: Open project detail
Tapping a project on Home, in Plan's List (see roadmap, "Inspector", for the Roadmap) or on a goal page SHALL open its project detail. The detail SHALL have its own URL so a browser reload reopens it.

#### Scenario: From Plan's List
- **WHEN** the user taps a project under a goal in Plan's List
- **THEN** that project's detail opens

#### Scenario: Reload in browser
- **WHEN** a project detail is open in the browser and the page is reloaded
- **THEN** the same project detail is shown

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

### Requirement: Next steps and open tasks in detail
The project detail SHALL list the project's open tasks once, with its next steps marked and listed first, each group ordered as in tasks ("Open task order"). Each row SHALL have a handle for reordering (see tasks, "Reorder open tasks"), and the section SHALL offer "Reset order" while the list has a manual order. It SHALL offer adding a task, and the task rows SHALL work as defined in tasks ("Task rows"). Without open tasks the section SHALL show an empty state with "Add task".

#### Scenario: Next steps first
- **WHEN** the project has the open tasks "Book venue" (next step), "Send invites" and "Write intro" (next step)
- **THEN** the detail lists "Book venue" and "Write intro" first, marked as next steps, then "Send invites"

#### Scenario: Not shown twice
- **WHEN** a task is a next step of the project
- **THEN** it is listed once in the detail

#### Scenario: Open a task
- **WHEN** the user clicks the open task "Book venue"
- **THEN** its task popup opens over the project detail

#### Scenario: Handles and reset
- **WHEN** the user has dragged a task to a new place in the list
- **THEN** every row shows its handle and the section offers "Reset order"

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

### Requirement: Status actions
Tapping the status chip SHALL offer the statuses Active, Paused, Backlog and Completed, except the current one. Choosing one SHALL set the corresponding status (`active`, `paused`, `backlog`, `completed`) immediately.

#### Scenario: Pause
- **WHEN** the user pauses an active project from its detail
- **THEN** the project's status is paused, it leaves Home and appears in the Backlog

#### Scenario: Complete
- **WHEN** the user completes a project from its detail
- **THEN** the project's status is completed and it appears in the Archive

#### Scenario: Current status not offered
- **WHEN** the project is active
- **THEN** the status chip offers Paused, Backlog and Completed, but not Active

### Requirement: Missing project
When the project of a detail does not exist or was deleted, the detail SHALL show "Project not found" instead of its content.

#### Scenario: Deleted from edit form
- **WHEN** the user deletes the project from its edit form opened from the detail
- **THEN** the edit form closes and the detail shows "Project not found"

### Requirement: Detail updates live
The project detail SHALL update immediately after any change to the project, its tasks, its habits or its log entries.

#### Scenario: Task added
- **WHEN** the user adds a task in the detail
- **THEN** the task appears in the open tasks without a reload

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
