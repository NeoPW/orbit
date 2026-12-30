# Tasks

- [ ] 1 Write the delta specs in `specs/<capability>/spec.md` for the capabilities in the proposal; `openspec validate phone-task-rows --strict` passes
- [ ] 2 `TaskRow.tsx` + css: phone row without the handle column, one-line details
- [ ] 3 `src/features/tasks/ui/useLongPressDrag.ts` + test of its pure decision (press, move, cancel): starts the existing `useRowDrag` after 400 ms without movement and blocks scrolling only while dragging
- [ ] 4 `npm run typecheck`, `npx eslint <changed files>` and the affected Vitest tests pass
- [ ] 5 Checked on the Android emulator (done by the orchestrator)
