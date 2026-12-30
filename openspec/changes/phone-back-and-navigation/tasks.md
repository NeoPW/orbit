# Tasks

- [ ] 1 Write the delta specs in `specs/<capability>/spec.md` for the capabilities in the proposal; `openspec validate phone-back-and-navigation --strict` passes
- [ ] 2 `src/core/ui/back-button.ts` + test: pure decision `backTarget(route, historyIndex)` (up, home, background) and `handleBack()` that first calls `closeTopLayer()`
- [ ] 3 `src/platform/back.ts`: `onBackButton(handler)` over `onBackButtonPress` from `@tauri-apps/api/app` (Android only) and `sendToBackground()` through a new `minimize` command of the reminders plugin (`src-tauri/src/reminders.rs`, `src-tauri/build.rs`, permissions, `RemindersPlugin.kt`: `moveTaskToBack(true)`); wired in `src/app/`
- [ ] 4 `src/core/routing/useRoute.ts`: `navigate(route, { replace })`; tab switches on the phone do not grow the history; finishing a workout replaces the session with its summary
- [ ] 5 `src/core/ui/components/TopBar.tsx` + css: back button (`goBack` with a fallback), optional title, actions slot, sticky, 56 px, phone only
- [ ] 6 `src/app/Shell.tsx`: scroll position per tab, transitions by direction (reduced motion respected)
- [ ] 7 `AndroidManifest.xml`: portrait
- [ ] 8 `npm run typecheck`, `npx eslint <changed files>` and the affected Vitest tests pass
- [ ] 9 Checked on the Android emulator (done by the orchestrator)
