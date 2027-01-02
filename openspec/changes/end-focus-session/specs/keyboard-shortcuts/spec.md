## MODIFIED Requirements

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
