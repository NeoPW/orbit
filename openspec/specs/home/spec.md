# home Specification

## Purpose

Defines the Home tab, the daily view of the app: the day line, one answer to "what now?", To do, the habits due today, the active projects in order of deadline, and the entry point for logging work.

## Requirements

### Requirement: Home layout
At 640 pixels and wider, Home SHALL show today's weekday and date with "New task" and "Log work", below it the day line over the full width (see day-timeline, "Day line on Home"), and below that, in as many columns as the width allows, up to three: the Now card with "Today's note"; "To do"; and a side column with "Habits due today" above the active projects. "Done today" SHALL follow below them. In a narrower window the columns SHALL move below each other without horizontal scrolling. A section without items SHALL show an empty state, except "Done today" and the active projects, which SHALL be hidden. The phone follows mobile-layout, "Home on the phone".

#### Scenario: Wide window
- **WHEN** Home is shown in a 1440 pixel wide window
- **THEN** the Now card, To do and the side column stand beside each other below the day line

#### Scenario: Narrow desktop window
- **WHEN** Home is shown in a 700 pixel wide window
- **THEN** every section is reachable by scrolling down and nothing scrolls sideways

#### Scenario: Empty section
- **WHEN** no habit is due today
- **THEN** "Habits due today" shows an empty state and the other sections are still shown

#### Scenario: Nothing done yet
- **WHEN** no task was completed today
- **THEN** "Done today" is not shown

#### Scenario: Phone unchanged
- **WHEN** Home is shown in a 390 pixel wide window
- **THEN** it has no day line, no Now card and no active projects

### Requirement: Habits due today on Home
The "Habits due today" section SHALL show every active habit that is due today (see habits) or already checked today as a chip with its title, labeled with the title of its linked project, or of its goal when it has no project, and visibly marked when checked today. Tapping a chip SHALL check or uncheck the habit for today.

#### Scenario: Habit labeled by project
- **WHEN** an active daily habit "Stretch" is linked to project "Marathon"
- **THEN** Home shows an unchecked chip "Stretch" labeled "Marathon"

#### Scenario: Habit labeled by goal
- **WHEN** an active daily habit "Read" is linked only to the goal "Learn Spanish"
- **THEN** Home shows a chip "Read" labeled "Learn Spanish"

#### Scenario: Checked habit stays listed
- **WHEN** a habit with 3 times per week has 2 earlier check-ins this week and the user checks it today
- **THEN** it stays on Home, shown as checked

#### Scenario: Check from Home
- **WHEN** the user taps the chip of an unchecked habit
- **THEN** the habit is shown as checked and a log entry for it exists

### Requirement: Today follows the calendar
Home SHALL use the device's local date for "today". When the date changes while the app is open, or when the app returns to the foreground on a later date, Home SHALL recompute the date, due habits and deadline badges for the new date.

#### Scenario: New day
- **WHEN** a daily habit was checked yesterday and the app is brought back to the foreground today
- **THEN** the habit is listed unchecked

### Requirement: Home updates live
Home SHALL update immediately after any change to habits, habit checks, tasks, projects, goals or measures, without a manual refresh.

#### Scenario: Project activated elsewhere
- **WHEN** the user activates a backlog project in the Plan tab and switches to Home
- **THEN** the project is listed under active projects

### Requirement: To do on Home
"To do" SHALL list the open next-step tasks of active projects and the open tasks outside projects (standalone or assigned to a goal), in To do order (see "To do order"). Each row SHALL show a drag handle (not on the phone, see mobile-layout, "Task rows on the phone"), a checkbox that completes the task (with Undo), the title, its project or goal, a deadline badge and an action to start a focus session. Clicking the row elsewhere SHALL open the task page.

#### Scenario: Next steps and loose tasks
- **WHEN** an active project has the next step "Draft outline" and the open task "Send invites", and the standalone task "Tax return" is open
- **THEN** To do lists "Draft outline" and "Tax return", but not "Send invites"

#### Scenario: Paused project
- **WHEN** a paused project has an open next step
- **THEN** it is not listed in To do

#### Scenario: Task of a goal
- **WHEN** the open task "Book physio" is assigned to the goal "Get fit"
- **THEN** To do lists it with "Get fit"

### Requirement: Create a task from Home
Home's "New task" SHALL open a sheet to create a task with a title, an optional deadline and an optional assignment (an active project or an active goal). A project can also be named in the title with `#` (see tasks, "Project suggestions in the new task title"). Typing a title and pressing Enter SHALL create a standalone task.

#### Scenario: Title and Enter
- **WHEN** the user clicks "New task", types "Tax return" and presses Enter
- **THEN** an open standalone task "Tax return" exists and is listed in To do

#### Scenario: Assign to a goal
- **WHEN** the user creates the task "Book physio" assigned to the goal "Get fit"
- **THEN** the task belongs to "Get fit" and is listed in To do

#### Scenario: Project in the title
- **WHEN** the user clicks "New task", types "Rerun benchmarks # Chapter 4" and presses Enter
- **THEN** the task "Rerun benchmarks" exists in "Chapter 4: Evaluation"

### Requirement: Done today on Home
"Done today" SHALL list the tasks completed today (local day), most recently completed first, each with a checked checkbox, its title, its project chip (or goal) and the time it was completed. Unchecking SHALL reopen the task (see tasks, "Reopen task"); clicking the row SHALL open the task page. The list SHALL update live and move to the new day at midnight.

#### Scenario: Completed task
- **WHEN** the user completes "Email supervisor" at 11:20
- **THEN** it leaves "To do" and appears at the top of "Done today" with "11:20"

#### Scenario: Reopen
- **WHEN** the user unchecks "Email supervisor" in "Done today"
- **THEN** the task is open again, leaves "Done today" and is back in "To do"

#### Scenario: Yesterday
- **WHEN** a task was completed yesterday
- **THEN** it is not in "Done today"

### Requirement: Start focus from a habit
Each chip in "Habits due today" SHALL have a small start button beside its check area that starts a focus session on the habit (see work-timer). Clicking the chip itself SHALL still check or uncheck the habit.

#### Scenario: Start from a chip
- **WHEN** the user uses the start button on the chip "Run 5 km"
- **THEN** a focus session for "Run 5 km" starts and the habit's checked state is unchanged

#### Scenario: Chip still checks
- **WHEN** the user clicks the chip "Run 5 km" itself
- **THEN** the habit is checked and no session starts

### Requirement: Open tasks on Home
Clicking a task in To do, in Done today or the title in the Now card on Home SHALL open it in the task popup (see tasks, "Task popup"). Home SHALL stay selected behind it.

#### Scenario: Open from To do
- **WHEN** the user clicks "Rerun benchmarks" in To do
- **THEN** the popup of "Rerun benchmarks" opens over Home and the Home tab stays selected

#### Scenario: From the Now card
- **WHEN** the user clicks the title "Case study copy" in the Now card
- **THEN** the popup of "Case study copy" opens

#### Scenario: Complete moves it to Done today
- **WHEN** the user completes a task in its popup on Home
- **THEN** the task moves from To do to Done today behind the popup

### Requirement: More tasks below To do
Directly below the To do list, Home SHALL show a toggle with an up chevron and N, the number of open tasks of active projects that are not next steps (named "Show less" for screen readers and in its tooltip), and those tasks below it, grouped by project in the side column's project order and, within a project, in the project's open task order (see tasks, "Open task order"), with the same rows and actions as To do, drag handle included where To do has one. Using the toggle SHALL hide them; it SHALL stay in its place, show a down chevron and N (named "Show N more") and list them again when used again. The tasks SHALL be listed whenever Home opens, also after they were hidden, and the toggle SHALL be hidden when there are no such tasks. While listed, their tasks SHALL count as To do tasks for the To do list keys (see keyboard-shortcuts), after the others.

#### Scenario: Listed when Home opens
- **WHEN** an active project has the next step "Draft outline" and the open task "Send invites", and the user opens Home
- **THEN** "Send invites" is listed below the toggle, which is below "Draft outline", with a drag handle (not on the phone), a checkbox, its project and a start action, and the toggle shows an up chevron and 1

#### Scenario: Order of the more tasks
- **WHEN** project P is listed before project Q in the side column, P's other open tasks are "B", "A" in its task order and Q has the other open task "C"
- **THEN** the more tasks read "B", "A", "C"

#### Scenario: Collapse
- **WHEN** the more tasks are listed and the user uses the toggle
- **THEN** they are hidden and the toggle shows a down chevron and their number

#### Scenario: Listed again after leaving Home
- **WHEN** the user hid the more tasks, opens Plan and then opens Home again
- **THEN** the more tasks are listed

#### Scenario: Nothing more
- **WHEN** every open task of the active projects is a next step
- **THEN** no toggle is shown

#### Scenario: Paused project stays hidden
- **WHEN** a paused project has an open task that is not a next step
- **THEN** it is not counted by the toggle and not listed

#### Scenario: Keys reach the more tasks
- **WHEN** To do lists two tasks, one more task is listed below the toggle and the user presses `3`
- **THEN** the more task is highlighted

### Requirement: Today's note on Home
"Today's note" SHALL hold the daily note of the current day (see daily-notes), shown formatted or as a multi-line text field as daily-notes describes, and empty when the day has none. When the date changes while Home is open, or Home is shown again on a later date, the field SHALL show the new day's note after saving what was typed.

#### Scenario: Note shown again
- **WHEN** today has the note "Call the bank" and the user opens Home
- **THEN** "Today's note" shows "Call the bank"

#### Scenario: New day
- **WHEN** the user typed "Call the bank" on 2026-11-09 and Home is shown again on 2026-11-10
- **THEN** "Today's note" is empty and the note of 2026-11-09 is "Call the bank"

### Requirement: Active projects ordered by deadline
Home's side column SHALL list all projects with status `active`, ordered by effective deadline (earliest first, none last), then by time added (oldest first).

#### Scenario: Deadline first
- **WHEN** project A has no deadline and project B has an effective deadline next month
- **THEN** B is listed before A

#### Scenario: Tie broken by time added
- **WHEN** projects A and B have no effective deadline and A was added before B
- **THEN** A is listed before B

### Requirement: To do order
To do SHALL be listed in its own order, independent of the projects' task order. Until the user reorders To do, its tasks SHALL be listed by time added (oldest first). After a reorder, tasks with a Home position SHALL come first, by position, and the others after them, by time added. Once To do has a manual order, marking a task as a next step SHALL put it at the end. Due dates SHALL NOT change the order.

#### Scenario: Time added
- **WHEN** To do has never been reordered and "Tax return" was added before the next step "Draft outline", which is due tomorrow
- **THEN** To do lists "Tax return" before "Draft outline"

#### Scenario: New task goes to the end
- **WHEN** To do was reordered to "Draft outline", "Tax return" and the user adds the standalone task "Call the bank"
- **THEN** To do reads "Draft outline", "Tax return", "Call the bank"

#### Scenario: New next step goes to the end
- **WHEN** To do has a manual order and the user marks the older task "Send invites" as a next step of an active project
- **THEN** "Send invites" is listed last in To do

#### Scenario: Independent of the project order
- **WHEN** the user moves "Book venue" above "Write intro" in their project, and both are next steps listed in To do as "Write intro", "Book venue"
- **THEN** To do still lists "Write intro" before "Book venue"

### Requirement: Reorder To do
The user SHALL be able to move a task of To do to another place in To do by dragging its handle (on the phone by a long press on the row, see mobile-layout, "Long press to move a task") or, with the handle focused, with `Alt+↑` and `Alt+↓`. The new order SHALL be kept, shown at once and synced with the other devices.

#### Scenario: Drag a task up
- **WHEN** To do lists A, B and C and the user drags C above A
- **THEN** To do reads C, A, B and stays so after a reload

#### Scenario: Keyboard
- **WHEN** the handle of B is focused and the user presses `Alt+↑`
- **THEN** B moves one place up and keeps the focus

#### Scenario: Synced
- **WHEN** the user reorders To do on the desktop and the phone syncs
- **THEN** the phone's To do shows the same order

### Requirement: Move a task into To do
Dropping a task of the more tasks into To do SHALL make it a next step of its project and put it at the drop position in To do. In its project's list it SHALL go to the end of the next steps. With its handle focused, `Alt+↑` on the first task of a project group SHALL do the same with the end of To do as position. The change SHALL be kept, shown at once and synced with the other devices.

#### Scenario: Drag up between two tasks
- **WHEN** To do lists A and B and the user drags the more task "Send invites" of project P between A and B
- **THEN** To do reads A, "Send invites", B, "Send invites" is a next step of P and it is no longer listed below the toggle

#### Scenario: End of the project's next steps
- **WHEN** P's next steps are "Draft outline" and the user drags P's more task "Send invites" to the top of To do
- **THEN** P's project page lists the next steps "Draft outline", "Send invites"

#### Scenario: Keyboard from the top of a group
- **WHEN** To do lists A and B, the handle of "Send invites", the first task of P's group, is focused and the user presses `Alt+↑`
- **THEN** To do reads A, B, "Send invites" and the handle of "Send invites" keeps the focus

### Requirement: Move a next step out of To do
Dropping a next step of a project from To do into its own project's group below the toggle SHALL remove it from the next steps and put it at the drop position in that group, which SHALL become its place among the project's other open tasks. A drop elsewhere below the toggle SHALL go to the top of its project's group. With its handle focused, `Alt+↓` on the last To do task SHALL also move it to the top of its group. Tasks outside projects SHALL stay in To do. The change SHALL be kept, shown at once and synced.

#### Scenario: Drag down into the project's group
- **WHEN** P's group below the toggle reads "B", "C" and the user drags P's next step "A" from To do between "B" and "C"
- **THEN** "A" is no longer in To do and is not a next step, and P's group and P's other open tasks on its project page read "B", "A", "C"

#### Scenario: Dropped next to another project
- **WHEN** the user drags P's next step "A" from To do into Q's group below the toggle
- **THEN** "A" is listed at the top of P's group and is not a next step

#### Scenario: Project without other open tasks
- **WHEN** all open tasks of P are next steps and the user drags P's next step "A" below the last To do task
- **THEN** "A" is listed below the toggle in P's group as its only task and the more tasks are listed

#### Scenario: Keyboard from the end of To do
- **WHEN** the last To do task is P's next step "A", its handle is focused and the user presses `Alt+↓`
- **THEN** "A" is the first task of P's group below the toggle and its handle keeps the focus

#### Scenario: Standalone task stays
- **WHEN** the user drags the standalone task "Tax return" from To do below the toggle
- **THEN** "Tax return" stays in To do at its previous place

### Requirement: Reorder the more tasks
The user SHALL be able to move a task below the toggle within its project's group by dragging its handle (on the phone by a long press on the row) or, with the handle focused, with `Alt+↑` and `Alt+↓`. The move SHALL change the project's order of its other open tasks (see tasks, "Reorder open tasks"), be kept, shown at once and synced. A drop in another project's group SHALL leave the task where it was.

#### Scenario: Within a group
- **WHEN** P's group reads "B", "C" and the user drags "C" above "B"
- **THEN** P's group and P's other open tasks on its project page read "C", "B"

#### Scenario: Other project's group
- **WHEN** the user drags P's task "B" into Q's group
- **THEN** "B" stays in P's group at its place and still belongs to P

### Requirement: Now card
At 640 pixels and wider, Home SHALL show one answer to "what now?" in a "Now" card. With a session it SHALL show the session (see work-timer, "Focus panel on Home"). Otherwise it SHALL show the first To do task with its project or goal, title, notes and deadline badge, with "Start focus", "Complete" and, when To do has further tasks, "Not now", and the focus field below. Without a session and To do tasks it SHALL show the focus field only. Clicking the title SHALL open the task popup. "Not now" SHALL move the task to the end of To do, with Undo putting it back first. The card's task SHALL stay in To do and be marked there.

#### Scenario: First To do task
- **WHEN** no session exists and To do reads "Draft outline", "Tax return"
- **THEN** the card shows "Draft outline" and To do marks "Draft outline"

#### Scenario: Not now
- **WHEN** To do reads "Draft outline", "Tax return", "Call the bank" and the user clicks "Not now"
- **THEN** To do reads "Tax return", "Call the bank", "Draft outline" and the card shows "Tax return"

#### Scenario: Undo Not now
- **WHEN** the user then uses Undo
- **THEN** To do and the card start with "Draft outline" again

#### Scenario: Session running
- **WHEN** a session for "Tax return" runs
- **THEN** the card shows its time and buttons, and To do marks "Tax return" if it is listed

#### Scenario: After ending a session
- **WHEN** the user ends the session in the card
- **THEN** the card shows the first To do task and the empty focus field

#### Scenario: Nothing to do
- **WHEN** To do is empty and no session exists
- **THEN** the card shows only the focus field and Start

### Requirement: Active projects on Home
At 640 pixels and wider, each active project SHALL be one entry with its title in the project's colour, its deadline (as in visual-design, "Deadline badge text") and the number of its open tasks as "N open". Values that are not set, and a count of 0, SHALL be left out. Clicking an entry SHALL open the project page. Without active projects the section SHALL be hidden.

#### Scenario: Project with deadline and tasks
- **WHEN** the lead time is 7 days, today is 2026-10-05 and "Thesis" has the deadline 2026-10-08 and 5 open tasks
- **THEN** its entry reads "Thesis", "In 3 days" and "5 open"

#### Scenario: Nothing set
- **WHEN** a project has no deadline and no open task
- **THEN** its entry shows only its title

#### Scenario: Open the project
- **WHEN** the user clicks the entry "Thesis"
- **THEN** the project page of "Thesis" opens
