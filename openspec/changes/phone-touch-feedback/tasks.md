# Tasks

- [x] 1 Write the delta specs in `specs/<capability>/spec.md` for the capabilities in the proposal; `openspec validate phone-touch-feedback --strict` passes
- [x] 2 `src/core/ui/theme.css`: transparent tap highlight, no text selection on controls, no overscroll glow of the page, `touch-action: manipulation` on controls
- [x] 3 All `:hover` rules in `src/**/*.module.css` inside `@media (hover: hover)`; `:active` states for the controls and rows that had them (a `ListRow` with `onOpen` lights up as a whole)
- [x] 4 Tooltips (`Button.module.css`) only with `(hover: hover)`; focus ring only after keyboard use (`src/core/ui/input-modality.ts`: `data-input="touch|keyboard"` on `<html>`); no textarea resize handle on the phone
- [x] 5 `src/core/ui/haptics.ts`: `tapFeedback()`, `successFeedback()`, `longPressFeedback()` over `vibrate` (Android only, never throws); used when a task is completed and a habit is checked
- [x] 6 `RestBar` docked to the bottom of the scroll area, also when the content is short
- [x] 7 `npm run typecheck`, `npx eslint <changed files>` and the affected Vitest tests pass
- [x] 8 `src/core/ui/theme.css`: the pressed state comes after a short delay, so quick taps and scrolls do not flash
- [ ] 9 Checked on the Android emulator (done by the orchestrator)
