## MODIFIED Requirements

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

### Requirement: Reorder the more tasks
The user SHALL be able to move a task below the toggle within its project's group by dragging its handle (on the phone by a long press on the row) or, with the handle focused, with `Alt+↑` and `Alt+↓`. The move SHALL change the project's order of its other open tasks (see tasks, "Reorder open tasks"), be kept, shown at once and synced. A drop in another project's group SHALL leave the task where it was.

#### Scenario: Within a group
- **WHEN** P's group reads "B", "C" and the user drags "C" above "B"
- **THEN** P's group and P's other open tasks on its project page read "C", "B"

#### Scenario: Other project's group
- **WHEN** the user drags P's task "B" into Q's group
- **THEN** "B" stays in P's group at its place and still belongs to P
