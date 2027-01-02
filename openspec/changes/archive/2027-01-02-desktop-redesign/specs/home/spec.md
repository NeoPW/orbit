## ADDED Requirements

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

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Active project entries
**Reason**: The project cards with up to three tasks repeated To do and its more tasks.
**Migration**: See "Active projects on Home"; the tasks are in To do and below its toggle.

### Requirement: Act on a project card
**Reason**: The project entries no longer list tasks.
**Migration**: Complete tasks in To do or on the project page; clicking an entry still opens the project.
