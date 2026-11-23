## MODIFIED Requirements

### Requirement: Reorder To do
The user SHALL be able to move a task of To do to another place in To do by dragging its handle or, with the handle focused, with `Alt+↑` and `Alt+↓`. The new order SHALL be kept, shown at once and synced with the other devices.

#### Scenario: Drag a task up
- **WHEN** To do lists A, B and C and the user drags C above A
- **THEN** To do reads C, A, B and stays so after a reload

#### Scenario: Keyboard
- **WHEN** the handle of B is focused and the user presses `Alt+↑`
- **THEN** B moves one place up and keeps the focus

#### Scenario: Synced
- **WHEN** the user reorders To do on the desktop and the phone syncs
- **THEN** the phone's To do shows the same order

## ADDED Requirements

### Requirement: More tasks below To do
Directly below the To do list, Home SHALL show a toggle with an up chevron and N, the number of open tasks of active projects that are not next steps (named "Show less" for screen readers and in its tooltip), and those tasks below it, grouped by project in the side column's project order and, within a project, in the project's open task order (see tasks, "Open task order"), with the same rows and actions as To do, drag handle included. Using the toggle SHALL hide them; it SHALL stay in its place, show a down chevron and N (named "Show N more") and list them again when used again. The tasks SHALL be listed whenever Home opens, also after they were hidden, and the toggle SHALL be hidden when there are no such tasks. While listed, their tasks SHALL count as To do tasks for the To do list keys (see keyboard-shortcuts), after the others.

#### Scenario: Listed when Home opens
- **WHEN** an active project has the next step "Draft outline" and the open task "Send invites", and the user opens Home
- **THEN** "Send invites" is listed below the toggle, which is below "Draft outline", with a drag handle, a checkbox, its project and a start action, and the toggle shows an up chevron and 1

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
The user SHALL be able to move a task below the toggle within its project's group by dragging its handle or, with the handle focused, with `Alt+↑` and `Alt+↓`. The move SHALL change the project's order of its other open tasks (see tasks, "Reorder open tasks"), be kept, shown at once and synced. A drop in another project's group SHALL leave the task where it was.

#### Scenario: Within a group
- **WHEN** P's group reads "B", "C" and the user drags "C" above "B"
- **THEN** P's group and P's other open tasks on its project page read "C", "B"

#### Scenario: Other project's group
- **WHEN** the user drags P's task "B" into Q's group
- **THEN** "B" stays in P's group at its place and still belongs to P

## REMOVED Requirements

### Requirement: More tasks in To do
**Reason**: The more tasks are now listed whenever Home opens and are reorderable; replaced by "More tasks below To do".
**Migration**: See "More tasks below To do", "Move a task into To do", "Move a next step out of To do" and "Reorder the more tasks".
