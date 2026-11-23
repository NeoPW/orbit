# Proposal

## Why

On Home, the open tasks behind "Show N more" can't be dragged. Turning one into a next step means opening it or its project, and moving a next step back out takes the same detour (feedback: "todo list hidden also needs to be draggable to the upper list"). Arranging the day should be possible right on Home, by dragging tasks freely between To do and the list below it. That list should also be visible without an extra click.

## What Changes

- The tasks below the toggle (the open tasks of active projects that are not next steps) get drag handles and can be moved by dragging or with `Alt+↑`/`Alt+↓` on the focused handle (docs/SPEC.md §6.1).
- Dropping one of these tasks into To do makes it a next step and puts it at the drop position in To do. In its project's list it goes to the end of the next steps, as when it is marked from a menu.
- Dropping a next step of a project into the lower list removes it from the next steps and puts it at the drop position in its own project's group. That position becomes its place among the project's other tasks. Only the task's own project group accepts the drop. Tasks outside projects (standalone or assigned to a goal) cannot be dropped there.
- Moving a task within its project group in the lower list changes the project's task order, which is the same order the project page shows.
- Keys match dragging:
  - `Alt+↑` on the first task of a project group in the lower list makes it a next step at the end of To do.
  - `Alt+↓` on the last To do task moves it to the top of its project group, if it belongs to a project.
- The lower list is expanded whenever Home opens. The toggle still collapses it until Home is left. `A` keeps toggling it.

Out of scope:
- Moving a task to another project by dropping it into that project's group.
- Remembering whether the lower list was collapsed.
- Other feedback items: workout styling, set and rest timers, the colour picker.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `home`: "More tasks in To do" is replaced by "More tasks below To do" (listed when Home opens, with drag handles); "Reorder To do" no longer excludes the more tasks; new requirements for moving a task into To do, moving a next step out of it, and reordering the more tasks.
- `keyboard-shortcuts`: "Show more key on Home" points to the renamed requirement, and its scenario starts from the expanded list.

## Impact

- Data: `src/features/tasks/data/tasks-repository.ts` gets two combined moves, each one batch:
  - make a task a next step at a To do position
  - remove it from the next steps at a position among its project's other tasks

  Reordering within a group reuses `moveTask`.
- UI: `src/features/tasks/ui/TaskRow.tsx` (`TaskList` drag) and `src/features/home/ui/HomeScreen.tsx`. A drag that crosses from one list to the other needs drop zones shared by both lists (see design.md).
- No schema change and no new packages. Sync is unchanged: the moves write existing columns (`is_next_step`, `home_position`, `sort_order`).
- docs/SPEC.md §6.1 says the lower list is "not reorderable there" and "starts collapsed". Both need updating.
