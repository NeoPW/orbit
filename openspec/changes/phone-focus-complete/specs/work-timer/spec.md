## MODIFIED Requirements

### Requirement: Complete a session
Complete SHALL ask "What did you get done?" with an optional note and then end the session; on the phone it asks in one bottom sheet (see mobile-layout, "Complete sheet on the phone"). A running stretch SHALL be logged with the note; when paused, a non-empty note SHALL be set on the last logged stretch. An entry has source `timer`, the stretch's start as its time, its whole minutes (at least 1) and the session's project, or task with its project or goal, or habit with its project or goal. Completing SHALL mark a task done (with the next-step prompt, see tasks), offer "Mark as done today" for a habit not yet checked today (on by default) and only end a project session; it then shows "Work logged".

#### Scenario: Complete a task session
- **WHEN** a session for the task "Book venue" started at 14:00 is completed at 14:40 with the note "Called three venues"
- **THEN** a 40-minute entry at 14:00 with that note exists, "Book venue" is done and no session exists

#### Scenario: Complete while paused
- **WHEN** a session for "Thesis" is paused and then completed with the note "Drafted chapter 2"
- **THEN** no new entry is created, the last logged stretch has the note "Drafted chapter 2" and no session exists

#### Scenario: Complete a habit session
- **WHEN** a session for the habit "Run 5 km" of "Training block 3" is completed after 40 minutes with "Mark as done today" on
- **THEN** a 40-minute entry belongs to the habit and "Training block 3", and the habit is checked for today

#### Scenario: Habit not marked
- **WHEN** the user turns "Mark as done today" off and completes a habit session
- **THEN** the time is logged and the habit stays unchecked

#### Scenario: Habit already checked
- **WHEN** a session for a habit that is already checked today is completed
- **THEN** the dialog does not offer "Mark as done today"

#### Scenario: Complete a project session
- **WHEN** a session for the project "Thesis" is completed
- **THEN** the stretch is logged on "Thesis", the project stays as it was and no session exists

#### Scenario: Task for a goal
- **WHEN** a session for the task "Book physio", assigned to the goal "Get fit", is completed
- **THEN** the entry belongs to the task and the goal and is listed on the task page

#### Scenario: Last next step
- **WHEN** a session for the last open next step of an active project is completed
- **THEN** the task is done and "What's the next step?" follows

### Requirement: Focus session on the phone
The phone SHALL offer the same focus panel, start actions, focus mode, pause, resume, completing (asked in one sheet, see mobile-layout "Complete sheet on the phone"), discard and time limit as the desktop (see "Start a session", "Pause and resume", "Complete a session" and "Focus panel on Home"). A running session SHALL keep its start time while the app is in the background, the screen is off or the app was closed, and show the correct worked time when the app is opened again. Starting a session on the phone SHALL replace a session on another device after they sync, as there is one timer for all devices.

#### Scenario: Start on the phone
- **WHEN** the user types a task in the focus panel on the phone and starts
- **THEN** a timer for the task runs and focus mode opens full screen

#### Scenario: Screen off
- **WHEN** a session started at 09:00 runs while the phone's screen is off and the app is opened again at 09:40
- **THEN** the timer shows 40 minutes worked

#### Scenario: Complete on the phone
- **WHEN** the user completes the session on the phone and answers "Drafted chapter 2"
- **THEN** a log entry with that note and the stretch's minutes exists and "Work logged" is shown

#### Scenario: Started on the phone, seen on the desktop
- **WHEN** a session is started on the phone and both devices sync
- **THEN** the desktop shows the same running session with the same start time
