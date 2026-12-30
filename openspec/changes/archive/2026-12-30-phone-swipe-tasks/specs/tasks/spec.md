## ADDED Requirements

### Requirement: Change the date from a sheet
On the phone, the date sheet of a task SHALL offer "Today", "Tomorrow", "Next week" (the next Monday), "Pick a date" (a calendar) and, only when the task has a date, "No date", each showing the weekday and date it gives, with the current choice marked. Choosing SHALL save the date at once, close the sheet and show a message with Undo that restores the previous date.

#### Scenario: Next week
- **WHEN** today is Wednesday 30-12-2026 and the user chooses "Next week"
- **THEN** the task is due 04-01-2027

#### Scenario: Undo
- **WHEN** the user chooses "Tomorrow" for a task without a date and then uses Undo
- **THEN** the task has no date again

#### Scenario: No date offered only with a date
- **WHEN** the sheet opens for a task without a date
- **THEN** "No date" is not listed
