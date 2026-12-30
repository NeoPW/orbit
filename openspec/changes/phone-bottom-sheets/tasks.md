# Tasks

- [ ] 1 Write the delta specs in `specs/<capability>/spec.md` for the capabilities in the proposal; `openspec validate phone-bottom-sheets --strict` passes
- [ ] 2 `src/core/ui/keyboard-inset.ts`: keeps `--keyboard-inset` on `<html>` from `window.visualViewport` (`innerHeight - visualViewport.height`), started in `src/main.tsx`
- [ ] 3 `src/core/ui/components/BottomSheet.tsx` + css: `<dialog>` with grab handle, drag to close, `useBackLayer`, padding for `--keyboard-inset` and the safe area; pure drag decision with a test
- [ ] 4 `Sheet.tsx`: bottom sheet on the phone; `guard` prop (default true when it has `onSave`) asks before discarding edited fields; `enterKeyHint`
- [ ] 5 `Menu.tsx`, `Select.tsx`, the calendar of `DateField.tsx`: bottom sheet with rows of at least 48 px on the phone, popover on the desktop
- [ ] 6 `ConfirmDialog`, `CompleteDialog`, `NextStepPrompt`, `TaskPopup`, `WorkoutSummary`: `useBackLayer`; the dialogs with a field stay above the keyboard
- [ ] 7 `npm run typecheck`, `npx eslint <changed files>` and the affected Vitest tests pass
- [ ] 8 Checked on the Android emulator (done by the orchestrator)
