# Tasks

- [ ] 1 Write the delta specs in `specs/<capability>/spec.md` for the capabilities in the proposal; `openspec validate phone-task-screen --strict` passes
- [ ] 2 `TaskPopup.tsx`: `useOpenTask()` navigates to the task on the phone; `useNotificationClicks.ts` follows
- [ ] 3 `src/features/tasks/ui/PhoneTaskScreen.tsx` + css, used by `TaskPage` on the phone; after deleting it goes back
- [ ] 4 The bottom navigation makes room for the action bar on this screen
- [ ] 5 `npm run typecheck`, `npx eslint <changed files>` and the affected Vitest tests pass
- [ ] 6 Checked on the Android emulator (done by the orchestrator)
