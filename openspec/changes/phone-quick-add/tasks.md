# Tasks

- [ ] 1 Write the delta specs in `specs/<capability>/spec.md` for the capabilities in the proposal; `openspec validate phone-quick-add --strict` passes
- [ ] 2 `src/features/tasks/ui/QuickAddSheet.tsx` + css, reusing `parseNewTaskTitle`, `matchProjects`, `createTask`; Enter saves
- [ ] 3 `TaskSheet.tsx`: optional initial values for a new task
- [ ] 4 `HomeScreen.tsx`: uses it on the phone
- [ ] 5 `npm run typecheck`, `npx eslint <changed files>` and the affected Vitest tests pass
- [ ] 6 Checked on the Android emulator (done by the orchestrator)
