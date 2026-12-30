## ADDED Requirements

### Requirement: Task screen on the phone
On the phone a task SHALL be one screen at the task's own address, with the top bar, whose Back returns to the screen it was opened from, or to Home when it was opened by its address. It SHALL show:
- the title in large text, wrapping;
- chips for the project (in its colour), "Next step", the deadline of an open task and "Done" for a done task, and none for "Open";
- the notes, when there are any;
- rows for the due date and for the project or goal, each only when set; the project row SHALL open the project, the goal is plain text;
- the log with its total and exactly one "Log work" button.

A menu in the top bar SHALL offer Edit, "Mark as next step" or "Remove from next steps" (open tasks of a project only) and Delete (with a confirmation). A bar at the bottom SHALL offer Complete and "Start focus" for an open task and Reopen for a done task, each at least 48 pixels high.

Completing from this screen SHALL go back to the previous screen; cancelling the next-step prompt SHALL stay. Deleting SHALL go back and show "Task deleted". The screen of a task that does not exist SHALL say it was not found and lead to Home.

#### Scenario: Open a task on the phone
- **WHEN** the user taps a task in Home's To do on the phone
- **THEN** the task's screen opens without a popup, and Back returns to Home

#### Scenario: Complete from the screen
- **WHEN** the user presses Complete on the task screen
- **THEN** the previous screen is shown with "Task completed" and Undo

#### Scenario: Cancel the next-step prompt
- **WHEN** completing asks for the next step and the user cancels
- **THEN** the task screen stays and the task is open

#### Scenario: Delete from the menu
- **WHEN** the user chooses Delete in the menu and confirms
- **THEN** the previous screen is shown with "Task deleted"

#### Scenario: One "Log work" button
- **WHEN** the screen of a task without log entries is shown
- **THEN** there is one "Log work" button

## MODIFIED Requirements

### Requirement: Task page
Every task SHALL have a page with its own address showing its title, notes, deadline, status and assignment (the assigned project or goal, clickable to open it, or "Standalone"), marked when it is one of its project's next steps, and the log entries recorded for it, newest first. The page SHALL offer complete (with Undo), reopen, edit, delete, log work and start a focus session, and for an open task of a project "Mark as next step" or "Remove from next steps". On the phone the page is laid out as "Task screen on the phone" says, which leaves out the "Open" status, "Standalone" and the link to the goal.

#### Scenario: Open from Home
- **WHEN** the user clicks a task in Home's To do
- **THEN** the task page opens and shows its deadline and assignment

#### Scenario: Open the assigned item
- **WHEN** the user clicks the assigned project on a task page
- **THEN** the project detail opens

#### Scenario: Open the assigned goal
- **WHEN** the user clicks the assigned goal "Get fit" on a task page
- **THEN** the goal page of "Get fit" opens

#### Scenario: Missing task
- **WHEN** the task page of a deleted task is opened
- **THEN** it says the task was not found

#### Scenario: Make next step
- **WHEN** the project "Wedding" has the next step "Draft outline" and the user chooses "Mark as next step" on the page of its open task "Book venue"
- **THEN** "Book venue" and "Draft outline" are both next steps and the page shows the next-step marker

#### Scenario: No next-step action outside projects
- **WHEN** the page of a standalone task is shown
- **THEN** it offers neither "Mark as next step" nor "Remove from next steps"

#### Scenario: Remove from next steps
- **WHEN** the user chooses "Remove from next steps" on the page of a next-step task
- **THEN** the task stays open and is no longer a next step

#### Scenario: Log on a goal's task
- **WHEN** the user logs 20 minutes on the task "Book physio", assigned to "Get fit"
- **THEN** the entry belongs to the task and to "Get fit"

#### Scenario: No importance
- **WHEN** the page of any task is shown
- **THEN** it shows no importance dots and its edit form has no importance field

### Requirement: Task popup
At 640 pixels window width and wider a task SHALL be openable in a popup centred over the current screen, which stays in place behind it. The tab and the address SHALL NOT change. On the phone there is no popup: wherever a task would open in it, the app SHALL go to the task's own screen instead (see "Task screen on the phone").

The popup SHALL show the same content as the task page (see "Task page"): title, status, notes, deadline, assignment, next-step marker, the actions (Complete or Reopen, Start focus, Edit, Delete, Mark as next step) and the log with its total and "Log work". It SHALL also offer "Open page", which opens the task page.

Closing:
- `Esc`, the close button and a click beside the popup SHALL close it.
- While a sheet or confirmation opened from the popup is shown, `Esc` SHALL close only that.
- Deleting the task SHALL close the popup and show "Task deleted".
- Any navigation SHALL close the popup, for example opening the assigned project or goal, "Open page" or the sidebar.

#### Scenario: Close with Esc
- **WHEN** the popup of a task is open and the user presses `Esc`
- **THEN** the popup closes and the screen behind it is unchanged

#### Scenario: Close beside the popup
- **WHEN** the user clicks outside the popup
- **THEN** the popup closes

#### Scenario: Esc in the edit sheet
- **WHEN** the user pressed Edit in the popup and presses `Esc` in the sheet
- **THEN** the sheet closes without saving and the popup stays open

#### Scenario: Complete in the popup
- **WHEN** the user presses Complete in the popup of an open task
- **THEN** the task is completed with Undo and the popup shows it as done

#### Scenario: Delete in the popup
- **WHEN** the user deletes the task from the popup and confirms
- **THEN** the popup closes and "Task deleted" is shown

#### Scenario: Open page
- **WHEN** the user presses "Open page" in the popup
- **THEN** the popup closes and the task page opens

#### Scenario: Open the assigned project
- **WHEN** the user clicks the assigned project "Portfolio site" in the popup
- **THEN** the popup closes and the project detail of "Portfolio site" opens
