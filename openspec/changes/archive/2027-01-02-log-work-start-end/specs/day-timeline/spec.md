## ADDED Requirements

### Requirement: Log work by dragging on the day line
Dragging with the mouse over the day line, starting on a part without a block or tick and before the current time, SHALL mark a time range in steps of 5 minutes, in either direction, and show its start, end and length. The range SHALL never reach past the current time. Letting go SHALL open Log work with that start and end filled in (see work-log, "Log work"); nothing SHALL be saved before a project or task is chosen. `Esc` while dragging SHALL drop the range. A click without dragging, or a drag that starts after the current time, SHALL do nothing.

#### Scenario: Log by dragging
- **WHEN** it is 15:00 and the user drags from 13:00 to 14:15, lets go and clicks "Thesis"
- **THEN** a manual entry for "Thesis" is shown on the day line from 13:00 to 14:15

#### Scenario: Backwards
- **WHEN** the user drags from 14:15 to 13:00
- **THEN** Log work opens with the start 13:00 and the end 14:15

#### Scenario: Up to now
- **WHEN** it is 15:02 and the user drags from 14:00 to beyond the current time
- **THEN** Log work opens with the start 14:00 and the end 15:02

#### Scenario: Time to come
- **WHEN** it is 15:00 and the user starts dragging at 17:00
- **THEN** no range is marked and Log work does not open

#### Scenario: Cancel
- **WHEN** the user drags a range and closes Log work without choosing anything
- **THEN** no entry is created and the range is no longer marked

#### Scenario: On a block
- **WHEN** the user presses on a block, moves the mouse and lets go
- **THEN** no range is marked

## MODIFIED Requirements

### Requirement: Log work from Today on the phone
The header of the phone's Today screen SHALL have a "Log work" button, whether or not the day has entries, that opens Log work for the day shown. The day's heading SHALL stay centred.

#### Scenario: Day with entries
- **WHEN** today has a logged entry and the user taps "Log work" in the header of Today
- **THEN** Log work opens with today as the day

#### Scenario: Past day
- **WHEN** the user shows yesterday on Today and taps "Log work"
- **THEN** Log work opens with yesterday as the day
