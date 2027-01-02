# roadmap Specification

## Purpose

The Roadmap view of Plan: a calendar of the active goals with their pace, their projects and due tasks, with an inspector for the selected goal or project.

## Requirements

### Requirement: Goals on the roadmap
Plan's Roadmap SHALL show a calendar with a line for today and one lane per active goal in sort order, with the goal's colour and title. A goal with a start and an end date SHALL have a bar from its start date to its end date, filled by its progress. Its projects SHALL be below it (see "Projects on the roadmap"), and active projects with a date but without an active goal SHALL have a lane "Without a goal". Without any goal, active project or open task the Roadmap SHALL show an empty state with "New goal".

#### Scenario: Goal bar
- **WHEN** a goal runs from 2026-10-01 to 2026-12-31 with 50 % progress
- **THEN** its bar covers those days and is filled to its middle

#### Scenario: Goal without measures
- **WHEN** a goal with dates has no measures
- **THEN** its bar is not filled and its lane reads "No measures"

#### Scenario: Empty roadmap
- **WHEN** no goal, project or task exists
- **THEN** the empty state "A goal with a start and an end date starts the roadmap" with "New goal" is shown

### Requirement: Pace of a goal
A goal with dates and measures SHALL show its progress and its pace: its progress compared with the share of its time that is gone, today counting half. The pace SHALL read "N days ahead" or "N days behind" (the difference as days of the goal's time), "On pace" when the shares differ by at most 3 percentage points, "Reached" at 100 %, "Not started yet" before the start date and "Time is up" after the end date. The bar SHALL mark the time gone, and the part missing when the goal is behind.

#### Scenario: Ahead
- **WHEN** a goal runs from 2026-10-01 to 2026-12-31, today is 2026-11-15 and its progress is 70 %
- **THEN** its lane reads "70 % · 19 days ahead"

#### Scenario: Behind
- **WHEN** the same goal has 30 % progress
- **THEN** its lane reads "30 % · 18 days behind" and the missing part is marked on the bar

#### Scenario: On pace
- **WHEN** the same goal has 50 % progress
- **THEN** its lane reads "50 % · On pace"

#### Scenario: Time is up
- **WHEN** a goal's end date was yesterday and its progress is 80 %
- **THEN** its lane reads "80 % · Time is up"

### Requirement: Projects on the roadmap
An active project with an effective deadline SHALL be a thin bar in its colour from the day it was added to that deadline, marked when the deadline is inherited from the goal. A project past its deadline SHALL show the days since then in the overdue colour. Backlog, paused and completed projects SHALL NOT be shown.

#### Scenario: Inherited deadline
- **WHEN** a project without its own deadline serves a goal ending 2026-12-31
- **THEN** its bar ends on 2026-12-31 and is marked as inherited

#### Scenario: Overdue project
- **WHEN** a project's deadline was 5 days ago
- **THEN** the 5 days after its bar are shown in the overdue colour

### Requirement: Task dates on the roadmap
Every open task with a due date SHALL be a mark on that day in the lane of its project or goal, overdue ones in the overdue colour; tasks without an active project or goal SHALL be in the lane "Other tasks". Marks too close to tell apart SHALL be joined into one with their number. Hovering a mark SHALL name its tasks. Clicking a mark of one task SHALL open the task popup, clicking a joined mark SHALL select its goal or project. A row "Due" SHALL show how much is due in each part of the calendar.

#### Scenario: Open a task
- **WHEN** the user clicks the mark of "Book venue"
- **THEN** the popup of "Book venue" opens over Plan

#### Scenario: Tasks due together
- **WHEN** a project has three tasks due on the same day
- **THEN** one mark with "3" is shown, and hovering it lists the three tasks

### Requirement: Items without a date
Goals without a start and end date and active projects without an effective deadline SHALL, unless one of their open tasks has a due date, be listed in a "No date" tray below the calendar, together with the open tasks without a due date (not those of a backlog or paused project). The tray SHALL show their number and can be collapsed. A goal SHALL keep its lane, which reads "No dates". It SHALL be hidden when everything has a date.

#### Scenario: Undated task
- **WHEN** the standalone task "Tax return" has no due date
- **THEN** it is in "No date", and clicking it opens its popup

#### Scenario: Project with a dated task
- **WHEN** a project has no deadline but a task due next week
- **THEN** it is in the calendar with the task's mark, not in "No date"

### Requirement: Move through the roadmap
The Roadmap SHALL offer the zoom levels Month, Quarter and Year, "Earlier", "Later" and "Today", and SHALL move by scrolling and by dragging the calendar. Zooming SHALL keep today in its place while it is visible. The view (Roadmap or List), zoom level and selection SHALL be kept while the app runs; the app SHALL start with the Roadmap at Quarter.

#### Scenario: Back from a goal page
- **WHEN** the user zooms to Year, opens a goal's page and goes back
- **THEN** Plan shows the Roadmap at Year with that goal selected

#### Scenario: Today
- **WHEN** the user moved to next year and clicks "Today"
- **THEN** the line for today is visible

### Requirement: Inspector
Clicking a goal or project on the Roadmap SHALL select it and show it in an inspector beside the calendar; a double click SHALL open its page. For a goal the inspector SHALL show its pace, dates, progress beside time gone, measures, projects and open tasks, and offer a new measure, project and task; for a project its deadline, goal, description and open tasks, and offer a new task. Both SHALL offer "Open page" and "Edit". Closing it SHALL return the focus to the item's row.

#### Scenario: Select a goal
- **WHEN** the user clicks the goal "Get fit"
- **THEN** the inspector shows "Get fit" and the Roadmap stays visible beside it

#### Scenario: Open the page
- **WHEN** the user double-clicks the goal "Get fit"
- **THEN** the goal page of "Get fit" opens

#### Scenario: Add a measure
- **WHEN** the user adds a measure in the inspector of a goal without measures
- **THEN** the inspector and the goal's lane show its progress and pace at once
