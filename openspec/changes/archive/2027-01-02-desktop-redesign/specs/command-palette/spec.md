## MODIFIED Requirements

### Requirement: Session entries
While a session exists, the palette SHALL offer "Pause" or "Resume", "Complete" (opening the complete dialog), "End" (see work-timer, "End a session") and "Set time limit" (offering the limit choices of focus mode); without a session it SHALL not show them.

#### Scenario: Pause from the palette
- **WHEN** a session runs and the user runs "Pause"
- **THEN** the session is paused and its stretch logged

#### Scenario: No session
- **WHEN** no session exists and the user types "pause"
- **THEN** no session entry is shown

#### Scenario: End from the palette
- **WHEN** a session for the task "Book venue" runs and the user runs "End"
- **THEN** its stretch is logged, "Book venue" stays open and no session exists
