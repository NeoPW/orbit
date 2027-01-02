## ADDED Requirements

### Requirement: Roadmap keys
On Plan's Roadmap `+` and `−` SHALL zoom in and out and `0` SHALL show today. `↓` SHALL move the focus into the calendar; there `↑` and `↓` SHALL move between rows, `←` and `→` between a row's label and its marks, `Home` and `End` to the first and last row, and `Enter` SHALL open the focused goal's or project's page. While the inspector is open it SHALL follow the focused row, and `Esc` SHALL close it. The keys SHALL be listed in the shortcut overlay and SHALL NOT fire while typing or while a dialog is open.

#### Scenario: Zoom
- **WHEN** the Roadmap shows Quarter and the user presses `+`
- **THEN** it shows Month

#### Scenario: Open with the keyboard
- **WHEN** the row of "Get fit" has the focus and the user presses `Enter`
- **THEN** the goal page of "Get fit" opens

#### Scenario: Inspector follows
- **WHEN** the inspector shows "Get fit" and the user presses `↓` to the row of its project "Marathon"
- **THEN** the inspector shows "Marathon"

#### Scenario: Not in the list
- **WHEN** Plan shows List and the user presses `+`
- **THEN** nothing happens

## MODIFIED Requirements

### Requirement: Global shortcuts
On the desktop and in the browser the app SHALL react to these keys on every screen: `T` opens New task, `L` opens Log work (both as sheets over the current screen), `F` opens the dock's focus launcher with the cursor in its field (see dock, "Start focus from the dock"; also while a session is paused), on Home puts the cursor in Home's focus field instead, and opens focus mode while a session runs, `Shift+H` Home, `Shift+P` Plan, `Shift+R` Review, `Shift+S` Stats, `Ctrl+,` Settings, `?` the shortcut overlay and `Ctrl+K` the command palette.

#### Scenario: New task from Plan
- **WHEN** the user presses `T` on the Plan screen
- **THEN** the New task sheet opens over Plan and saving it leaves Plan shown

#### Scenario: Log work
- **WHEN** the user presses `L` on a project page
- **THEN** the Log work sheet opens

#### Scenario: Focus field
- **WHEN** no session exists and the user presses `F` on the Review screen
- **THEN** the launcher opens over Review with the cursor in "What are you working on?"

#### Scenario: Focus field on Home
- **WHEN** no session exists and the user presses `F` on Home
- **THEN** the cursor is in Home's "What are you working on?" and no launcher opens

#### Scenario: Focus mode with a session
- **WHEN** a session runs and the user presses `F`
- **THEN** focus mode opens

#### Scenario: Focus field while paused
- **WHEN** a session is paused and the user presses `F` on Plan
- **THEN** the launcher opens over Plan with the cursor in "What are you working on?"

#### Scenario: Switch screens
- **WHEN** the user presses `Shift+P`, then `Shift+R`, then `Shift+H`
- **THEN** Plan, then Review, then Home is shown

#### Scenario: Stats
- **WHEN** the user presses `Shift+S` on Home
- **THEN** Stats is shown

#### Scenario: Settings
- **WHEN** the user presses `Ctrl+,` on Home
- **THEN** Settings is shown

### Requirement: Shortcut overlay
`?` SHALL open an overlay that lists every shortcut with its key, grouped as Global, Home, Plan and Focus mode. `Esc` or `?` SHALL close it.

#### Scenario: Open and close
- **WHEN** the user presses `?` and then `Esc`
- **THEN** the overlay with all shortcuts was shown and is closed again

### Requirement: Focus mode keys
In focus mode `Space` SHALL pause a running session and resume a paused one, `Enter` SHALL open the complete dialog (where `Enter` completes), `E` SHALL end the session (see work-timer, "End a session"), `Esc` SHALL leave focus mode, `Delete` SHALL discard (with the confirmation while running), `L` SHALL open the time limit menu, and `+` and `−` SHALL raise or lower the time limit by 5 minutes. `−` SHALL remove a limit of 5 minutes or less; `+` without a limit SHALL set 5 minutes above the worked time, rounded up to whole 5 minutes.

#### Scenario: Pause and resume with Space
- **WHEN** a session runs in focus mode and the user presses `Space` twice
- **THEN** the session was paused, its stretch logged, and runs again

#### Scenario: Complete with Enter
- **WHEN** the user presses `Enter` in focus mode, types "Drafted chapter 2" and presses `Enter`
- **THEN** the session is completed with that note

#### Scenario: Raise the limit
- **WHEN** the session's limit is 30 minutes and the user presses `+`
- **THEN** the limit is 35 minutes

#### Scenario: Lower to no limit
- **WHEN** the session's limit is 5 minutes and the user presses `−`
- **THEN** the session has no limit

#### Scenario: Plus without a limit
- **WHEN** a session without a limit has 12 minutes worked and the user presses `+`
- **THEN** the limit is 20 minutes

#### Scenario: Discard with Delete
- **WHEN** a running session is in focus mode and the user presses `Delete` and confirms
- **THEN** the running stretch is discarded and focus mode closes

#### Scenario: End with E
- **WHEN** a session for the task "Book venue" runs in focus mode and the user presses `E`
- **THEN** its stretch is logged, "Book venue" stays open and focus mode closes

### Requirement: Session keys on Home
On Home, while a session exists, `P` SHALL pause it when it runs, `R` SHALL resume it when it is paused, `C` SHALL open its Complete dialog (see work-timer, "Complete a session") and `E` SHALL end it (see work-timer, "End a session"), both whether it runs or is paused. Without a session, `P`, `R`, `C` and `E` SHALL do nothing; `P` SHALL do nothing while the session is paused and `R` while it runs. Like the other shortcuts they SHALL NOT fire while typing in a field or while a dialog is open, and SHALL be listed in the shortcut overlay.

#### Scenario: Pause with P
- **WHEN** a session for "Thesis" runs and the user presses `P` on Home
- **THEN** the session is paused and the field to start something else is shown

#### Scenario: Resume with R
- **WHEN** a session for "Thesis" is paused and the user presses `R` on Home
- **THEN** the session runs again

#### Scenario: Complete with C
- **WHEN** a session for "Thesis" is paused and the user presses `C` on Home
- **THEN** the Complete dialog for "Thesis" opens

#### Scenario: No session
- **WHEN** no session exists and the user presses `P`, `R`, `C` or `E` on Home
- **THEN** nothing happens

#### Scenario: End with E
- **WHEN** a session for "Thesis" is paused and the user presses `E` on Home
- **THEN** no session exists and the focus panel shows only the text field and Start
