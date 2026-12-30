# Tasks

- [x] 1 Write the delta specs in `specs/<capability>/spec.md` for the capabilities in the proposal; `openspec validate phone-dates-and-times --strict` passes
- [x] 2 `src/core/dates/friendly.ts` + test: `friendlyDate(date, today)`; hook `useFormatDate()` that returns it on the phone and `formatDate` elsewhere
- [x] 3 Use the hook where the phone shows dates (Home, Today, task, log, workouts, settings)
- [x] 4 `DateField.tsx` and `TimeField.tsx`: buttons that open the pickers on the phone; `src/core/ui/components/TimeWheel.tsx`
- [x] 5 `npm run typecheck`, `npx eslint <changed files>` and the affected Vitest tests pass
- [ ] 6 Checked on the Android emulator (done by the orchestrator)
