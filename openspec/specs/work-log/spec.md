# work-log Specification

## Purpose

Records the work done on projects as log entries (manually, from habits and from completed tasks), makes logging possible in two taps from Home, and lets the user see and remove a project's entries.

## Requirements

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

### Requirement: Recently used projects first
Log work SHALL order the active projects, the open tasks of each project, and the open tasks outside projects each on their own: items with log entries first, ordered by their most recent entry (newest first), followed by the rest ordered by title. A project's most recent entry SHALL count the entries of its tasks and habits too.

#### Scenario: Recent first
- **WHEN** project B was logged yesterday, project A last week and project C never
- **THEN** Log work lists B, A, C

#### Scenario: Tasks within a project
- **WHEN** "Thesis" has the open tasks "Draft intro" (logged yesterday), "Add figures" (never logged) and "Check references" (logged last week)
- **THEN** below "Thesis" they are listed "Draft intro", "Check references", "Add figures"

#### Scenario: Task work counts for the project
- **WHEN** project A itself was logged last week and a task of project B was logged yesterday
- **THEN** B is listed before A

### Requirement: Log work from project detail
The project detail's "Log work" action SHALL open the same form with the project already chosen and a save button. Saving SHALL create a manual log entry for the project with the entered time and note.

#### Scenario: Log from detail
- **WHEN** it is 15:00 and the user uses "Log work" in a project's detail, enters the start 14:30 and saves
- **THEN** a manual 30-minute entry for that project is listed first in its log

### Requirement: Log entry display
Each listed log entry SHALL show its date as `dd-mm-yyyy` and local time as `HH:mm`, its duration if set (for example "45 min" or "1 h 30 min"), its note, and its source (manual, habit, task, timer or workout) as an icon with its name as tooltip.

#### Scenario: Duration format
- **WHEN** a log entry has a duration of 90 minutes
- **THEN** it shows "1 h 30 min"

#### Scenario: Workout source
- **WHEN** a workout log entry is listed
- **THEN** it shows the workout icon with the tooltip "Workout"

### Requirement: Delete log entry
The user SHALL be able to delete a log entry after confirming. Deleting an entry created by a habit check SHALL also remove that habit check. A workout entry SHALL NOT offer delete in the list; it is removed by deleting its session on the phone.

#### Scenario: Delete manual entry
- **WHEN** the user deletes a manual log entry and confirms
- **THEN** the entry is no longer listed

#### Scenario: Delete habit entry
- **WHEN** the user deletes the log entry of today's check of habit "Run" and confirms
- **THEN** "Run" is shown unchecked on Home

#### Scenario: Workout entry
- **WHEN** a workout log entry is listed on a project page
- **THEN** it has no delete button

### Requirement: Total time worked
The total time worked SHALL be shown as the sum of the durations of an item's log entries, in the duration format (see "Log entry display"), or "No time logged" without any: on a task's page for the entries of that task, on a project's page for all entries of the project including those of its tasks and habits, and at the right end of each habit's row in Plan's Habits section for the entries of that habit. It SHALL update live when entries are added or deleted.

#### Scenario: Task total
- **WHEN** the task "Rerun benchmarks" has a 45-minute timer entry and a 30-minute Log work entry
- **THEN** its page shows "1 h 15 min" as time worked

#### Scenario: Project total includes tasks and habits
- **WHEN** the project "Thesis" has a 60-minute entry of its own, a 30-minute entry of its task "Draft intro" and a 20-minute entry of its habit "Read papers"
- **THEN** its page shows "1 h 50 min" as time worked

#### Scenario: Habit total in Plan
- **WHEN** the habit "Run 5 km" has two 40-minute focus sessions and checks without duration
- **THEN** its row in Plan's Habits section shows "1 h 20 min" at its right end

#### Scenario: Nothing logged
- **WHEN** a task has no entries with a duration
- **THEN** its page shows "No time logged"

#### Scenario: Deleted entry
- **WHEN** the 45-minute entry of "Rerun benchmarks" is deleted
- **THEN** its page shows "30 min"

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

### Requirement: Entry editor actions
The entry editor SHALL offer a link to what the entry belongs to: the task in the task popup, else the project, else the goal (for a habit entry its project, else its goal). An entry without any of them SHALL have no link. The editor SHALL also offer Delete, which works as "Delete log entry" and closes the editor.

#### Scenario: Open the task
- **WHEN** the user opens the editor of an entry of the task "Rerun benchmarks" and uses its link
- **THEN** the popup of "Rerun benchmarks" opens

#### Scenario: Delete from the editor
- **WHEN** the user uses Delete in the editor of today's check entry of the habit "Run" and confirms
- **THEN** the entry is gone from the timeline and "Run" is shown unchecked on Home

#### Scenario: Nothing to link
- **WHEN** an entry belongs to no task, project or goal
- **THEN** its editor has no link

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
