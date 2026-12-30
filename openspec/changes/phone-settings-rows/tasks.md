# Tasks

- [ ] 1 Write the delta specs in `specs/<capability>/spec.md` for the capabilities in the proposal; `openspec validate phone-settings-rows --strict` passes
- [ ] 2 `src/features/settings/ui/PhoneSettings.tsx`, `SettingRow.tsx` + css, used by `SettingsScreen` on the phone, on the same settings store
- [ ] 3 `BottomNav.tsx`: dot when the last sync failed, from the existing sync state
- [ ] 4 `npm run typecheck`, `npx eslint <changed files>` and the affected Vitest tests pass
- [ ] 5 Checked on the Android emulator (done by the orchestrator)
