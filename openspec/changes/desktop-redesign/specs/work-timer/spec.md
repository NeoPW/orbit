## ADDED Requirements

### Requirement: End a session
End SHALL end the session, running or paused, without completing what it ran for and without a dialog. A running stretch SHALL be logged as in "Pause and resume"; a paused session SHALL end without a further entry. A task SHALL stay open, without the next-step prompt, and a habit SHALL stay as it was. It then SHALL show "Work logged" when a stretch was logged, else "Session ended". Home's focus panel SHALL then be as without a session, and focus mode SHALL return to the previous screen.

#### Scenario: End while running
- **WHEN** a session for the task "Book venue" started at 14:00 is ended at 14:40
- **THEN** a 40-minute entry at 14:00 without a note exists, "Book venue" is still open and no session exists

#### Scenario: End while paused
- **WHEN** a session for "Book venue" is paused and then ended
- **THEN** no further entry is created, "Book venue" is still open and no session exists

#### Scenario: End a habit session
- **WHEN** a session for the habit "Run 5 km", not yet checked today, is ended after 20 minutes
- **THEN** a 20-minute entry belongs to the habit and the habit stays unchecked

#### Scenario: Panel empty afterwards
- **WHEN** the user ends the session in Home's focus panel
- **THEN** the panel shows only the text field and Start

## MODIFIED Requirements

### Requirement: Focus panel on Home
Without a session or while the session is paused, Home's focus panel SHALL offer a text field "What are you working on?" (see "Start with a new task") and Start, with no choice of length. While the user types, the field SHALL suggest at most 8 open tasks and active habits whose title contains the text (ignoring case), each with its project's colour and name (a habit marked "Habit"); arrow keys and Enter or a click pick a suggestion, and Tab accepts the highlighted suggestion, or the first one when none is highlighted, without starting (Tab without suggestions moves focus on). With a session, the panel SHALL show what it runs for, the worked time (counting up every second while running, `m:ss`, from one hour on `h:mm:ss`), the time limit and overtime, Pause or Resume, Complete, End and "Focus mode"; a paused session SHALL be marked "Paused" and shown compactly above the text field and Start. Starting from the field while a session is paused SHALL end the paused session as in "One timer at a time" (its logged time stays, its task stays open) and start the new one.

#### Scenario: Running timer
- **WHEN** a timer for "Thesis" without a time limit has run for 1 hour, 5 minutes and 3 seconds
- **THEN** the focus panel shows "Thesis", "1:05:03", Pause, Complete, End and "Focus mode"

#### Scenario: Paused session
- **WHEN** a session for "Thesis" is paused at 25 minutes worked
- **THEN** the focus panel shows "Thesis", "Paused", "25:00", Resume, Complete, End and "Focus mode", and below them the text field and Start

#### Scenario: Overtime
- **WHEN** a session with a 30-minute limit has 32 minutes and 10 seconds worked
- **THEN** the panel shows that the 30 minutes are over and "+2:10" overtime, and the timer keeps running

#### Scenario: No timer
- **WHEN** no session exists
- **THEN** the focus panel offers the text field and Start, and no lengths

#### Scenario: Suggestions
- **WHEN** the user types "bench" and the open task "Rerun benchmarks" of "Chapter 4: Evaluation" exists
- **THEN** "Rerun benchmarks" is suggested with the colour and name of "Chapter 4: Evaluation"

#### Scenario: Tab completes
- **WHEN** the user types "bench" and presses Tab
- **THEN** the field shows "Rerun benchmarks" and no session starts

#### Scenario: Tab with the second highlighted
- **WHEN** two suggestions are shown, the second is highlighted and the user presses Tab
- **THEN** the second suggestion is chosen

#### Scenario: Habit suggested
- **WHEN** the user types "run" and the active habit "Run 5 km" of "Training block 3" exists
- **THEN** "Run 5 km" is suggested, marked "Habit", with the colour of "Training block 3"

#### Scenario: Pick with the keyboard
- **WHEN** suggestions are shown and the user presses the down arrow and Enter
- **THEN** the first suggestion is chosen and Start starts a session for it

#### Scenario: Start something else while paused
- **WHEN** a session for "Thesis" is paused and the user types "Call the bank" in the focus panel and starts
- **THEN** the session for "Thesis" ends without a further entry, the task "Call the bank" is created and a session for it runs

#### Scenario: No field while running
- **WHEN** a session runs
- **THEN** the focus panel shows no text field

### Requirement: Focus mode
Focus mode SHALL fill the window with only what the session runs for, its notes (a task's notes or a project's description), a large timer with the worked time, the time limit and overtime, the time limit control, Pause or Resume, Complete and End, with Discard in the top-right corner. A paused session SHALL be marked "Paused". Escape or "Leave focus mode" SHALL return to the previous screen while the session stays as it is.

#### Scenario: Open focus mode
- **WHEN** a focus session for "Book venue" with notes "Call three venues" starts
- **THEN** the window shows only "Book venue", "Call three venues", the timer, the time limit control, Pause, Complete, End and Discard in the top-right corner

#### Scenario: Pause in focus mode
- **WHEN** the user pauses in focus mode
- **THEN** focus mode stays open, shows "Paused" and offers Resume instead of Pause

#### Scenario: Leave without stopping
- **WHEN** the user presses Escape in focus mode
- **THEN** the previous screen is shown and the session is still running
