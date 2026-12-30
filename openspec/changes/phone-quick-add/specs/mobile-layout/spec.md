## MODIFIED Requirements

### Requirement: Quick add task
The phone SHALL offer a quick-add button on Home that opens a small bottom sheet above the on-screen keyboard: a title field, focused at once, a row of chips "Today", "Tomorrow", "Date" (a calendar) and "Project" (the active projects and goals with their colours), a round "Add task" button that is disabled while the title is empty, and "More". A selected chip SHALL be filled and show its choice; tapping a selected "Today" or "Tomorrow" again SHALL clear the date. The keyboard's Enter key and "Add task" SHALL save the task, close the sheet and show the message "Task added"; saving a task with only a title SHALL be possible. "More" SHALL open the full new task form with the entered title, date and assignment. Closing with a typed title SHALL first ask "Discard changes?". The project suggestions after `#` in the title (see tasks, "Project suggestions in the new task title") SHALL be shown in the sheet above the keyboard, be picked with a tap and set the project chip.

#### Scenario: Add by title
- **WHEN** the user taps the quick-add button, types "Call the bank" and presses Enter
- **THEN** the standalone task "Call the bank" is created, appears in To do and "Task added" is shown

#### Scenario: Project by tap
- **WHEN** the user types "Update CV # port" in the quick-add title, taps the suggestion "Portfolio site" and presses Enter
- **THEN** the task "Update CV" is created in "Portfolio site"

#### Scenario: Due tomorrow
- **WHEN** the user types a title, taps "Tomorrow" and taps "Add task"
- **THEN** the task is created with tomorrow's date as its due date

#### Scenario: Open the full form
- **WHEN** the user types a title, taps "Today" and then "More"
- **THEN** the new task form opens with that title and today as the due date

#### Scenario: Close with a title
- **WHEN** the user typed a title and presses Back
- **THEN** "Discard changes?" is asked
