## ADDED Requirements

### Requirement: Habit rows on the phone
On the phone the habits due today SHALL be full-width rows at least 48 pixels high, each with its check, its title and project or goal, and a start-focus button at the right edge. A tap anywhere on the row except the start button SHALL check or uncheck the habit; a checked habit SHALL have a filled check and a struck-through, muted title. Ticking SHALL NOT light up the row.

#### Scenario: Check by the row
- **WHEN** the user taps the title of an unchecked habit on the phone
- **THEN** the habit is checked and its title is struck through

#### Scenario: Start from the row
- **WHEN** the user taps a habit's start button
- **THEN** a focus session on the habit starts and the habit stays unchecked
