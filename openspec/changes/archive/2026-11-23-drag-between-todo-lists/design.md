# Design

## Context

Home shows two lists, each rendered by a separate `TaskList` ([TaskRow.tsx](../../../src/features/tasks/ui/TaskRow.tsx)): To do (flat, `onMove` → `moveTodoTask`) and the more tasks (no `onMove`). The more tasks have no group headers. `listMoreTodo` returns them in project order, so each project's tasks form one contiguous run. The move toggle sits between the two lists.

`TaskList` handles dragging itself. It captures the pointer on the handle, measures the rows of the dragged task's group and computes a target index within that group. A drag therefore never leaves its own list.

The two orders live on the task: `home_position` for To do and `sort_order` for the project list. Both follow the same rule: the first move numbers the whole list, and later moves write only the moved task.

## Goals / Non-Goals

**Goals:**
- One drag that spans To do, the toggle and the more tasks, with drop indicators only where a drop is allowed.
- Each move across the lists is one atomic write (one `db.batch`), so a sync never sees a half-moved task.
- The decision about where a drop goes is a pure function with unit tests. There are no component tests in the project.

**Non-Goals:**
- A drag library. The hand-rolled pointer drag stays.
- Autoscroll while dragging past the edge of the screen. The existing lists don't have it either.

## Decisions

### 1. Two combined repository moves

The new functions go in `tasks-repository.ts`. Both reuse `positionWrites`, `positionBetween` and `positionTooClose`.

- `moveIntoTodo(id, toIndex)`:
  - sets `is_next_step = true`
  - gives the task the To do position `toIndex`, using the same first-move numbering as `moveTodoTask`
  - if the project list has a manual order, puts the task at the end of the project's next steps (the existing `setNextStep` rule)

  All writes go in one batch.
- `moveOutOfTodo(id, toIndex)`:
  - sets `is_next_step = false`
  - clears `home_position`
  - puts the task at `toIndex` among the project's other open tasks, numbering the whole project list on its first move as `moveTask` does

  All writes go in one batch. Clearing `home_position` means that marking the task again later puts it at the end of To do instead of back at a stale place.
- Moves within a group of the more tasks use the existing `moveTask` unchanged, since the group is exactly the project's "other tasks" group.

Alternative considered: calling `setNextStep` and then `moveTodoTask`. This was rejected because it makes two writes with an intermediate state (the task at the end of To do) that could sync or flash on screen.

### 2. The drop rule as a pure function

`homeDrop(id, todo, more, slot)` goes in `src/features/home/domain/`. It returns one of five results:
- `{ kind: 'todo', index }` (reorder To do)
- `{ kind: 'into', index }` (a more task into To do)
- `{ kind: 'out', index }` (a next step out of To do)
- `{ kind: 'within', index }` (reorder within a project group)
- `null` (snap back, including a drop at the task's own place)

It takes:
- the dragged task's id
- the To do list and the more tasks as shown, as `{ id, projectId }` rows
- the pointer's slot: an insertion index in To do or in the more tasks, counted without the dragged task

It encodes the rules from the spec:
- Standalone tasks never leave To do.
- A To do task dropped outside its own project's run goes to the top of its own run. This also covers projects without a run and a collapsed list.
- A more task dropped in another project's run returns `null`.

The UI only measures rows and maps the pointer to a slot. The rest is testable without a DOM.

### 3. One drag area on Home instead of two lists

The pointer drag logic moves out of `TaskList` into a hook, `useRowDrag`, in `src/features/tasks/ui/`. The hook measures the rows inside a container element by `data-task-id`, follows the pointer, and reports the slot under it.

- `TaskList` keeps its current props and behaviour for project pages and uses the hook with its own container.
- On Home, one container wraps To do, the toggle and the more tasks, so a single drag sees every row.
- Home passes `homeDrop` to decide the target and which indicator to show. A null result shows no indicator.

Alternative considered: one `TaskList` rendering all rows with "zones". This was rejected because the toggle and the empty state sit between the lists, and To do and the more tasks have different row extras.

### 4. Keys at the list boundary

`TaskList` gets an optional `onMoveBeyond(task, 'up' | 'down')`. It is called when `Alt+↑` is pressed on the first row of a group, or `Alt+↓` on the last row of a group. Today those keys do nothing.

Home uses it as follows:
- `Alt+↑` on the first row of a project run in the more tasks → `moveIntoTodo(id, todo.length)`
- `Alt+↓` on the last To do row of a project task → `moveOutOfTodo(id, 0)`

To keep groups within the more tasks, Home renders them with a project-based `groupOf`: `TaskList` gets an optional `groupOf` prop that defaults to today's next-step grouping. After the move, the existing refocus logic gives the handle its focus back once the row shows up in the other list.

### 5. Listed when Home opens

`showMore` starts as `true`, and after a move out of To do it is set to `true` again so the moved task stays visible. The state stays local to `HomeScreen` and isn't saved anywhere.

## Risks / Trade-offs

- **The rows move while dragging.** When the toggle hides, or a project's run starts or ends, row positions change. → Measure the rows once when the drag starts, as `TaskList` does now, and reload the data only after the drop.
- **Refocus across lists after a key move.** The focused handle unmounts in one list and mounts in the other. → Look up the handle in Home's container instead of the list's own container.
- **The `TaskList` refactor touches the project page's drag.** → Keep `TaskList`'s behaviour identical and check the project page in the desktop app.
