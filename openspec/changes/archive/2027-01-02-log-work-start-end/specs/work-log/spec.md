## ADDED Requirements

### Requirement: Start and end of work
Log work and the entry editor SHALL take the time of work as a start and an end (`HH:mm`). With both, the entry's duration SHALL be the time between them, shown below the fields in the duration format while they are entered. With only one of them the entry SHALL have that time and no duration. An end earlier than the start SHALL mean work over midnight when that makes at most 12 hours; otherwise, and when both are the same, an error SHALL be shown. A start or end later than the current time SHALL show an error. With an error nothing SHALL be saved.

#### Scenario: Length shown
- **WHEN** the user enters the start 13:00 and the end 14:15
- **THEN** "1 h 15 min" is shown below the fields

#### Scenario: End before start
- **WHEN** the user enters the start 14:00 and the end 13:00 and saves
- **THEN** an error is shown and nothing is saved

#### Scenario: Same time
- **WHEN** the user enters 13:00 as start and as end and saves
- **THEN** an error is shown and nothing is saved

#### Scenario: End in the future
- **WHEN** it is 15:00 and the user enters the start 14:00 and the end 16:00 and saves
- **THEN** an error is shown and nothing is saved

### Requirement: Work on an earlier day
Log work SHALL take today or any earlier day; a later day or none SHALL show an error and nothing SHALL be saved. On an earlier day the end SHALL be empty until the user enters it, and with both times empty an error SHALL be shown. The day SHALL be the one the work started on, so work over midnight ends the day after; only when the day is today and the start would lie in the future, work over midnight started the day before.

#### Scenario: Yesterday
- **WHEN** the user chooses yesterday as the day, enters 13:00 and 14:30 and clicks "Thesis"
- **THEN** the entry for "Thesis" runs from 13:00 to 14:30 yesterday and is not on today's timeline

#### Scenario: Late evening
- **WHEN** the user chooses the 11th as the day, enters 23:00 and 00:30 and clicks "Thesis"
- **THEN** the entry runs from 23:00 on the 11th to 00:30 on the 12th

#### Scenario: No time
- **WHEN** the user chooses yesterday, enters no time and clicks "Thesis"
- **THEN** an error is shown and nothing is saved

#### Scenario: Tomorrow
- **WHEN** the user enters tomorrow's date as the day and clicks "Thesis"
- **THEN** an error is shown and nothing is saved

## MODIFIED Requirements

### Requirement: Log work
Home's "Log work" SHALL open a sheet with a start, an end (see "Start and end of work"), a day and a note, followed by the active projects, each with its open tasks below it, and then the open tasks outside projects. The start SHALL be empty; the end SHALL show the current time and follow it until the user changes it. Clicking a project or task SHALL save a log entry for it with the entered time and note and source `manual` (for a task also its project or goal), close the sheet and show "Work logged". The day SHALL be today until the user changes it (see "Work on an earlier day"). With both times empty the entry SHALL have the current time and no duration.

#### Scenario: Two clicks
- **WHEN** the user clicks "Log work" on Home and then the project "Thesis"
- **THEN** a manual log entry for "Thesis" with the current time and no duration exists

#### Scenario: Only the start entered
- **WHEN** it is 15:00, the user enters the start 14:15 and the note "Chapter 2" and clicks "Thesis"
- **THEN** the entry for "Thesis" has a duration of 45 minutes and the note "Chapter 2", and the timeline shows it from 14:15 to 15:00

#### Scenario: Start and end
- **WHEN** it is 15:00, the user enters the start 13:00 and the end 14:30 and clicks "Thesis"
- **THEN** the timeline shows the entry from 13:00 to 14:30

#### Scenario: Start without end
- **WHEN** the user enters the start 13:00, clears the end and clicks "Thesis"
- **THEN** the entry has no duration and is shown as a tick at 13:00

#### Scenario: Over midnight
- **WHEN** it is 00:40, the user enters the start 23:00 and the end 00:30 and clicks "Thesis"
- **THEN** the entry runs from 23:00 yesterday to 00:30 today and has 90 minutes

#### Scenario: Start in the future
- **WHEN** it is 15:00 and the user enters the start 16:00, clears the end and clicks "Thesis"
- **THEN** an error is shown and no entry is created

#### Scenario: Nothing to log on
- **WHEN** there is no active project and no open task outside projects
- **THEN** the sheet shows an empty state and creates nothing

#### Scenario: Log on a task
- **WHEN** the user clicks the standalone task "Tax return" in Log work
- **THEN** a manual entry for that task exists and is listed on its task page

#### Scenario: Log on a project's task
- **WHEN** the active project "Thesis" has the open task "Draft intro", it is 15:00, and the user enters the start 14:30 and clicks "Draft intro" below "Thesis"
- **THEN** a manual 30-minute entry for "Draft intro" and "Thesis" exists and is listed on the task's page and the project's page

#### Scenario: Tasks of inactive projects
- **WHEN** the paused project "Garden" has the open task "Buy seeds"
- **THEN** Log work lists neither "Garden" nor "Buy seeds"

### Requirement: Log work from project detail
The project detail's "Log work" action SHALL open the same form with the project already chosen and a save button. Saving SHALL create a manual log entry for the project with the entered time and note.

#### Scenario: Log from detail
- **WHEN** it is 15:00 and the user uses "Log work" in a project's detail, enters the start 14:30 and saves
- **THEN** a manual 30-minute entry for that project is listed first in its log

### Requirement: Edit log entry
The entry editor (opened from the day timeline, see day-timeline "Open from a block") SHALL show the entry's start, end and note, filled in, with Save and Cancel; an entry without a duration SHALL show its time as the start and no end. Saving SHALL change only these values: the entry keeps its day, its source and what it belongs to. Cancel SHALL change nothing. A workout entry SHALL NOT be editable.

#### Scenario: Change the note
- **WHEN** the user opens the entry of "Thesis" with the note "Chapter 2", changes the note to "Chapter 3" and saves
- **THEN** the entry's note is "Chapter 3" and its time, duration and project are unchanged

#### Scenario: Cancel
- **WHEN** the user changes the end in the editor and cancels
- **THEN** the entry is unchanged

#### Scenario: Habit check keeps its date
- **WHEN** the user edits the entry of yesterday's check of the habit "Run" and saves it with a new start time
- **THEN** "Run" is still checked for yesterday and the entry is still on yesterday's timeline

### Requirement: Edited entry time
Saving the editor with a changed time SHALL set the entry's time as the timeline reads it: for a timer entry the start, for any other entry the end, and without a duration the one time entered. The times SHALL follow "Start and end of work", with the start on the entry's day; work over midnight ends the day after. Without any time an error SHALL be shown and nothing saved.

#### Scenario: Shorter manual entry
- **WHEN** a manual entry is shown from 13:30 to 14:30 and the user changes its end to 14:15
- **THEN** the entry has 45 minutes and the timeline shows it from 13:30 to 14:15

#### Scenario: Start of a timer stretch
- **WHEN** a timer entry runs from 09:00 to 09:45 and the user changes its start to 08:30
- **THEN** the entry's time is 08:30, it has 75 minutes and the timeline shows it from 08:30 to 09:45

#### Scenario: Add time to a dot
- **WHEN** the habit check of "Run" is a dot at 07:10 and the user enters the end 07:50 and saves
- **THEN** the timeline shows a "Run" block from 07:10 to 07:50

#### Scenario: Over midnight
- **WHEN** an entry of yesterday runs from 23:00 to 23:30 and the user changes its end to 00:30
- **THEN** the entry runs from 23:00 yesterday to 00:30 today

#### Scenario: Start in the future
- **WHEN** it is 15:00 and the user sets the start of today's entry to 16:00 and clears its end
- **THEN** an error is shown and the entry is unchanged

## REMOVED Requirements

### Requirement: Duration validation
**Reason**: A duration is no longer typed in; it follows from the start and the end.
**Migration**: See "Start and end of work" for what is checked instead. Stored entries are unchanged.
