# goals Specification

## Purpose

Lets the user define time-boxed goals they work toward, link projects, tasks, habits and work to them, track their progress through measures, and see on one page everything that serves a goal.

## Requirements

### Requirement: Create goal
The user SHALL be able to create a goal with a title, an optional description, a start date, an end date and a color. Title, start date and end date are required; the end date SHALL NOT be before the start date. New goals have status `active` and are added after existing goals.

#### Scenario: Create valid goal
- **WHEN** the user creates a goal "Get fit" from 2026-10-01 to 2026-12-31
- **THEN** the goal is saved with status active and appears in the Plan tab

#### Scenario: Missing title
- **WHEN** the user tries to save a goal without a title
- **THEN** the goal is not saved and the title field shows an error

#### Scenario: End before start
- **WHEN** the user picks an end date earlier than the start date
- **THEN** the goal is not saved and the date fields show an error

### Requirement: Edit goal
The user SHALL be able to edit a goal's title, description, dates, color and status (`active`, `completed`, `archived`), with the same validation as on creation.

#### Scenario: Change end date
- **WHEN** the user changes a goal's end date
- **THEN** the effective deadline of its projects without their own deadline changes accordingly

#### Scenario: Complete goal
- **WHEN** the user sets a goal's status to completed
- **THEN** the goal disappears from the Plan tab's goals section and appears in the Archive

### Requirement: Goal colour
A goal SHALL have a colour (see visual-design, "Item colours"). A new goal SHALL get the farthest colour from the active goals (see visual-design, "Farthest colour for a new item") unless the user picks one in the form. The goal form SHALL NOT offer "Auto". A goal without a stored colour SHALL show the palette colour of its position in the goal order until it gets one. The goal's colour SHALL mark the goal in Plan and on its page and colour the progress bars of the goal and its measures.

#### Scenario: Pick a colour
- **WHEN** the user picks hue 30 at the regular level for "Get fit" and saves
- **THEN** "Get fit" is marked in that colour in Plan and its progress bars use it

#### Scenario: New goal
- **WHEN** the user creates the goal "Learn Spanish" without picking a colour
- **THEN** it gets the farthest colour from the active goals

#### Scenario: Goal without a colour
- **WHEN** a goal has no stored colour and is second in the goal order
- **THEN** it shows the second palette colour

#### Scenario: Older goal colour
- **WHEN** a goal has the stored colour `#FB7185`
- **THEN** it is shown in that colour in every theme

### Requirement: Delete goal together with its measures
The user SHALL be able to delete a goal after confirming. The confirmation SHALL state that its measures (with their count) are deleted as well. Deleting SHALL soft-delete the goal and its measures; projects, tasks and habits linked to the goal SHALL keep existing without the goal link, and log entries SHALL stay.

#### Scenario: Confirmation names measures
- **WHEN** the user starts deleting a goal with 3 measures
- **THEN** the confirmation states that the goal and its 3 measures will be deleted

#### Scenario: Linked projects survive
- **WHEN** the user deletes a goal that an active project serves, and confirms
- **THEN** the goal and its measures are gone and the project appears under "Projects without a goal"

#### Scenario: Assigned task survives
- **WHEN** the user deletes a goal with an assigned open task, and confirms
- **THEN** the task still exists and is standalone

#### Scenario: Cancel delete
- **WHEN** the user cancels the delete confirmation
- **THEN** the goal and its measures are unchanged

### Requirement: Goal progress
A goal's progress SHALL be the average progress of its measures (see measures). A goal without measures SHALL have no progress and SHALL be shown without a percentage.

#### Scenario: Average
- **WHEN** a goal has measures at 40 % and 80 %
- **THEN** its progress is 60 %

#### Scenario: No measures
- **WHEN** a goal has no measures
- **THEN** it shows no percentage anywhere

### Requirement: Goal deadline badge
An active goal SHALL show a deadline badge for its end date wherever it is listed and on its page, as defined in visual-design ("Deadline badge text"): amber when the end date is within the deadline lead time, red "Overdue" when the end date has passed, the date otherwise. Completed and archived goals SHALL NOT show a deadline badge.

#### Scenario: Overdue goal
- **WHEN** today is 2026-10-07 and an active goal ended on 2026-09-30
- **THEN** it shows a red "Overdue" badge

#### Scenario: Ending soon
- **WHEN** the lead time is 7 days and an active goal ends in 3 days
- **THEN** its badge is amber and reads "In 3 days"

#### Scenario: Completed goal
- **WHEN** a completed goal's end date has passed
- **THEN** it is not marked overdue

### Requirement: Goal page
Every goal SHALL have a page with its own address (see app-shell). It SHALL show a header with the goal's color, title, progress, date range, a status chip and the deadline badge, then the description and the sections measures, projects, tasks and habits, work, and weekly notes (see weekly-notes). The page SHALL offer Edit and Delete; the status chip SHALL offer the other statuses in a menu and change the status immediately.

#### Scenario: Open from Plan
- **WHEN** the user clicks the goal "Get fit" in Plan's List, or double-clicks it on the Roadmap
- **THEN** the goal page opens with its date range, measures, projects and work, not the edit form

#### Scenario: Complete from the status chip
- **WHEN** the user chooses "Completed" in the status chip of an active goal
- **THEN** the goal's status is completed and it is listed in the Archive

#### Scenario: Missing goal
- **WHEN** the page of a deleted goal is opened
- **THEN** it says the goal was not found

### Requirement: Projects on the goal page
The goal page SHALL list the projects serving the goal: active projects first (in Plan order), then backlog and paused projects with their status chip. Completed projects SHALL be counted ("3 completed") instead of listed. Tapping a project SHALL open its detail. An "Add project" action SHALL open the project form with this goal preselected.

#### Scenario: Order and status
- **WHEN** a goal has the active project "Marathon plan" and the paused project "Gym routine"
- **THEN** "Marathon plan" is listed first and "Gym routine" after it with a "Paused" chip

#### Scenario: Completed projects counted
- **WHEN** two projects serving the goal are completed
- **THEN** the page shows "2 completed" and does not list them

#### Scenario: Add project for the goal
- **WHEN** the user taps "Add project" on the page of "Get fit" and saves a project "Swim course"
- **THEN** "Swim course" serves "Get fit" and is listed on its page

### Requirement: Tasks and habits on the goal page
The goal page SHALL list the open tasks assigned to the goal and the habits linked to it. Tapping a task SHALL open it in the task popup (see tasks, "Task popup"); tapping a habit SHALL open its edit form.

#### Scenario: Assigned task
- **WHEN** the open task "Book physio" is assigned to the goal
- **THEN** it is listed on the goal page and tapping it opens its task popup

### Requirement: Work on a goal
Work on a goal SHALL be every log entry linked to the goal, to a project serving it, or to a task of the goal or of one of its projects. A project's work SHALL count for the goal it serves now. The goal page SHALL show the number of entries and total duration of its work in the current week and in total, and its most recent log entries, newest first.

#### Scenario: Work through a project
- **WHEN** 2 entries of 30 minutes were logged this week on "Marathon plan", which serves "Get fit"
- **THEN** the page of "Get fit" shows 2 entries and 1 h this week

#### Scenario: Work on an assigned task
- **WHEN** 45 minutes were logged on the task "Book physio", assigned to "Get fit"
- **THEN** the entry counts as work on "Get fit"

#### Scenario: Project linked later
- **WHEN** a project with 3 entries from last month is linked to "Get fit" today
- **THEN** its 3 entries count in the total work of "Get fit"

### Requirement: Goal page updates live
The goal page SHALL update immediately after changes to the goal, its measures, the projects serving it, its tasks and habits, log entries and weekly notes, also after a sync.

#### Scenario: Measure changed
- **WHEN** the user raises a measure on the goal page
- **THEN** the goal's progress and its progress bar update without a reload
