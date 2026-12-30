# Tasks

- [x] 1 Write the delta specs in `specs/<capability>/spec.md` for the capabilities in the proposal; `openspec validate phone-back-and-navigation --strict` passes
- [x] 2 `src/core/ui/back-button.ts` + test: pure decision `backTarget(route, historyIndex)` (up, home, background) and `handleBack()` that first calls `closeTopLayer()`
- [x] 3 `src/platform/back.ts`: `onBackButton(handler)` over `onBackButtonPress` from `@tauri-apps/api/app` (Android only) and `sendToBackground()` through a new `minimize` command of the reminders plugin (`src-tauri/src/reminders.rs`, `src-tauri/build.rs`, permissions, `RemindersPlugin.kt`: `moveTaskToBack(true)`); wired in `src/app/`
- [x] 4 `src/core/routing/useRoute.ts`: `navigate(route, { replace })`; tab switches on the phone do not grow the history; finishing a workout replaces the session with its summary
- [x] 5 `src/core/ui/components/TopBar.tsx` + css: back button (`goBack` with a fallback), optional title, actions slot, sticky, 56 px, phone only
- [x] 6 `src/app/Shell.tsx`: scroll position per tab, transitions by direction (reduced motion respected)
- [x] 7 `AndroidManifest.xml`: portrait
- [x] 8 `npm run typecheck`, `npx eslint <changed files>` and the affected Vitest tests pass
- [x] 9 `src/app/screen-snapshot.ts`: the previous screen stays visible until the new one is drawn (no blank flash)
- [x] 10 Checked on the Android emulator (done by the orchestrator)
