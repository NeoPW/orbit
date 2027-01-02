## MODIFIED Requirements

### Requirement: Compact focus panel on the phone
On the phone Home's idle focus panel SHALL have no "Focus" heading and SHALL show the field, with "What are you working on?" as its placeholder and accessible name, and Start as an icon button on one line; the keyboard's Enter key SHALL be labelled "go". The buttons of a running session SHALL share one row, with "Focus mode" as an icon button.

#### Scenario: Idle panel
- **WHEN** Home is shown on the phone without a session
- **THEN** the field and Start are on one line and no "Focus" heading is shown

#### Scenario: Running session
- **WHEN** a session is running on the phone
- **THEN** Pause, Complete, End and "Focus mode" are in one row
