# Tasks

## 1. Session

- [x] 1.1 `src/features/timer/data/timer-repository.ts`: `endTimer` logs a running stretch without a note and ends the session in one batch; paused, it only ends it; it returns whether a stretch was logged. `completeTimer` keeps its behaviour. Tests in `timer-repository.test.ts` for work-timer "End while running", "End while paused" and "End a habit session"; `npx vitest run src/features/timer` passes
- [x] 1.2 `src/features/timer/ui/useSessionActions.tsx`: `end` calls `endTimer`, runs `onEnded` and shows "Work logged" or "Session ended"

## 2. Shortcuts and palette

- [x] 2.1 `src/app/shortcuts/keys.ts`, `requests.ts` and `ShortcutProvider.tsx`: `E` as `session-end` on Home and `focus-end` in focus mode, listed in the overlay. Tests in `keys.test.ts` for both keys, and not while typing; `npx vitest run src/app/shortcuts` passes
- [x] 2.2 `src/features/palette/entries.ts` and where its session commands run: "End" while a session exists. Extend the existing entries test; `npx vitest run src/features/palette` passes

## 3. Buttons

- [x] 3.1 `src/features/timer/ui/FocusPanel.tsx`: End (stop icon) after Complete, running and paused; on the phone an icon button, so each row stays one line at 360 px
- [x] 3.2 `src/features/timer/ui/FocusMode.tsx`: End after Complete with its key in the tooltip, and `E`

## 4. Documentation and verification

- [x] 4.1 `docs/SPEC.md`: §5 "Timer and focus" (End, beside Complete and Discard), the focus panel and focus mode descriptions, keyboard shortcuts and command palette
- [x] 4.2 `npm run check` passes
- [ ] 4.3 Desktop app and browser: start on a task, End from Home, from focus mode and while paused; the panel is empty, the task is still in To do and the time is in the day's timeline. Browser at 360 px: the same from Home
