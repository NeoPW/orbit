## ADDED Requirements

### Requirement: Complete sheet on the phone
On the phone, completing a focus session SHALL open one bottom sheet titled "What did you get done?" with what the session ran for and the worked time, the optional note, "Mark as done today" where it is offered, and one full-width "Complete" button. Only when completing leaves the task's project without a next step, the sheet SHALL also ask "What's next?": a field for a new task and the project's other open tasks to pick one or more from, the first five with "Show all" for the rest; in place of the separate prompt of tasks "Prompt after the last next step". Leaving this part empty SHALL skip it. Completing SHALL have the same effects as on the desktop, and "Work logged" SHALL be shown once the sheet is closed. Closing the sheet without "Complete" SHALL change nothing. The note SHALL have the focus on opening only when "What's next?" is not asked.

#### Scenario: One sheet for both questions
- **WHEN** the user completes a session for the last open next step "Draft outline", types a note and the new task "Write intro", and taps "Complete"
- **THEN** the time is logged with the note, "Draft outline" is done, "Write intro" is a next step and no further dialog appears

#### Scenario: Second part left empty
- **WHEN** the user completes such a session with "What's next?" left empty
- **THEN** the task is done and the project has no next step

#### Scenario: Another next step remains
- **WHEN** the user completes a session for a next step while its project has another open one
- **THEN** the sheet does not ask "What's next?"
