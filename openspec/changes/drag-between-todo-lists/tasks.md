# Tasks

## 1. Repository moves

- [x] 1.1 `src/features/tasks/data/tasks-repository.ts`: add `moveIntoTodo(db, clock, id, toIndex)`. In one batch it sets `isNextStep`, gives the task To do position `toIndex` (numbering To do on its first move) and, if the project has a manual order, puts it at the end of the next steps. Tests in `tasks-repository.test.ts` for home "Drag up between two tasks" and "End of the project's next steps"; `npx vitest run src/features/tasks/data` passes
- [x] 1.2 Same file: add `moveOutOfTodo(db, clock, id, toIndex)`. In one batch it clears `isNextStep` and `homePosition` and puts the task at `toIndex` among the project's other open tasks (numbering the project list on its first move); it does nothing for a task without a project. Tests for home "Drag down into the project's group" (the project page order matches) and "Project without other open tasks"; tests pass

## 2. Drop rule

- [x] 2.1 `src/features/home/domain/home-drop.ts`: pure `homeDrop(dragged, lists, slot)` returning `todo`/`out`/`within` with an index, or `null` (design.md §2). Tests in `home-drop.test.ts` for home "Dropped next to another project", "Standalone task stays", "Other project's group" and "Within a group"; `npx vitest run src/features/home/domain` passes

## 3. Drag across both lists

- [x] 3.1 `src/features/tasks/ui/useRowDrag.ts` + `TaskRow.tsx`: move the pointer drag out of `TaskList` into a hook that measures `[data-task-id]` rows in a given container and reports the slot under the pointer. `TaskList` keeps its props and behaviour. Check in the browser that a project page still reorders by drag and `Alt+↑/↓`
- [x] 3.2 `TaskRow.tsx`: add optional `groupOf` and `onMoveBeyond(task, 'up' | 'down')` props to `TaskList`. `onMoveBeyond` is called by `Alt+↑` on the first row or `Alt+↓` on the last row of a group. Refocus finds the handle in the nearest shared container. `npx tsc --noEmit` passes
- [x] 3.3 `src/features/home/ui/HomeScreen.tsx`:
  - one drag container around To do, the toggle and the more tasks
  - the more tasks get handles and are grouped per project
  - drops go through `homeDrop` to `moveTodoTask`, `moveIntoTodo`, `moveOutOfTodo` or `moveTask`, with an indicator only at allowed slots
  - `Alt+↑`/`Alt+↓` at the boundaries are wired through `onMoveBeyond`

  Check in the browser (`npm run dev`) every scenario in home "Move a task into To do", "Move a next step out of To do" and "Reorder the more tasks", including that the handle keeps focus after a key move
- [x] 3.4 `HomeScreen.tsx`: `showMore` starts `true` and is set to `true` after a move out of To do. Check home "Listed when Home opens", "Collapse", "Listed again after leaving Home" and keyboard-shortcuts "Expand and collapse with A" in the browser

## 4. Docs

- [x] 4.1 Update docs/SPEC.md §6.1 (To do paragraph). The more tasks:
  - are listed when Home opens
  - are reorderable within their project
  - can be dragged into To do, and next steps out of it, with the matching `Alt+↑`/`Alt+↓`

  Verify that the paragraph no longer says "not reorderable" or "starts collapsed"

## 5. Verification

- [x] 5.1 `npm run check` passes
- [x] 5.2 Verify in the desktop app (`npm run desktop`, WebKitGTK) and the browser: drag up, drag down, within a group, snap-back into another project, standalone stays, keys at the boundaries; a project page's drag still works; on the phone layout (narrow window) a more task can be dragged by touch
- [x] 5.3 Verify sync with the local server (`npm run server:dev`): move a task into To do on one client, sync the other, and check that it is a next step at the same place
