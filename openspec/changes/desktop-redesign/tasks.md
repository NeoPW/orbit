# Tasks

Each group is one commit. The app works after every group.

## 1. End a session (already built on this branch)

- [x] 1.1 `src/features/timer/data/timer-repository.ts`, `ui/useSessionActions.tsx`: `endTimer` and the action `end`, with tests for work-timer "End while running", "End while paused" and "End a habit session"
- [x] 1.2 `src/app/shortcuts/{keys,requests}.ts`, `ShortcutProvider.tsx`, `src/features/palette/{entries.ts,CommandPalette.tsx}`: `E` on Home and in focus mode, "End" in the palette, with tests
- [x] 1.3 `src/features/timer/ui/{FocusPanel,FocusMode}.tsx`: the End buttons, on the phone as an icon button
- [x] 1.4 `docs/SPEC.md`: End in §5, the focus panel, focus mode, shortcuts and palette

## 2. Dock

- [x] 2.1 Move `src/experiments/dock/` to `src/app/dock/` and the destination list to `src/app/destinations.ts`; `src/app/Shell.tsx` and `Shell.module.css` use the dock, its column and the page widths directly; delete `Sidebar.tsx` and `Sidebar.module.css`. The moved `session.test.ts` passes
- [x] 2.2 `src/app/shortcuts/requests.ts`, `ShortcutProvider.tsx`, `src/app/dock/{Dock,FocusLauncher}.tsx`: requests for the palette and the launcher replace the simulated `Ctrl+K` and the own `F` listener. Put the choice of what `F` does in a pure function in `keys.ts` and test the keyboard-shortcuts scenarios "Focus field", "Focus field on Home", "Focus field while paused" and "Focus mode with a session"
- [x] 2.3 `src/app/dock/SessionSegment.tsx`: End after Complete, with `E` in its tooltip on Home; the dock still fits a window 600 px high with a paused session
- [x] 2.4 Test for `src/app/dock/` focus options: dock "At most four tasks"

## 3. Day line Home

- [x] 3.1 Move the day line to `src/features/timeline/` (`domain/day-line.ts`, `data/day-line-loader.ts`, `ui/DayLine.tsx`) with its tests; add what is missing of day-timeline "Block position", "Habits checked together" and "Late evening"
- [x] 3.2 `src/features/home/ui/`: `DesktopHome.tsx` and `NowCard.tsx` from the experiment; `HomeScreen.tsx` chooses between it and the phone's column, without `arrange`; delete the project cards and `src/features/timeline/ui/TodayTile.*`
- [x] 3.3 `src/features/tasks/ui/TaskRow.tsx`: a prop marks the Now task, replacing the attribute set from outside
- [x] 3.4 Test "Not now" and "Undo Not now" in `src/features/tasks/data/tasks-repository.test.ts`, as far as the To do move tests do not cover them

## 4. Roadmap

- [x] 4.1 Move `roadmap.ts` and `data.ts` to `src/features/plan/domain/roadmap.ts` and `data/roadmap-loader.ts` with their tests; add what is missing of roadmap "Pace of a goal", and loader tests for "Inherited deadline", "Undated task" and "Project with a dated task"
- [x] 4.2 Move the components to `src/features/plan/ui/roadmap/`; `PlanScreen.tsx` becomes the screen with Roadmap and List, its styles without `data-exp`; delete the old `PlanScreen`, keeping the styles its sections use
- [x] 4.3 `src/app/shortcuts/{keys,screen-keys}.ts`, `ShortcutOverlay`, `PlanScreen.tsx`: the scope and group "Plan"; `keys.test.ts` covers "Zoom" and "Not in the list"

## 5. Remove the scaffolding

- [x] 5.1 Delete `src/experiments/`; remove its code from `index.html`, `src/main.tsx`, `src/app/Shell.tsx` and `src/features/settings/ui/SettingsScreen.tsx`, and the `data-ui` and `data-railed` hooks from `src/core/ui/components/`, `TaskRow.tsx` and `FocusPanel.tsx`. A search for `experiment`, `data-exp` and `data-ui` in `src/` and `index.html` finds nothing left over

## 6. Documentation and verification

- [x] 6.1 `docs/SPEC.md`: §6 (dock instead of sidebar), §6.1 (Day line Home), §6.3 and §6.6a (mentions of project cards and sidebar), §6.4 (Roadmap and List), §6.7 (shortcuts, themes, phone layout)
- [x] 6.2 `npm run check` passes
- [ ] 6.3 Desktop app and browser at 1440 and 700 px: navigate and start, pause and end a session from the dock on Plan; on Home, Now card with "Not now" and Undo, drag in To do, open a block of the day line; on Plan, select, zoom, open a page and go back, and the List; `?` lists the Plan keys. End from Home, focus mode and while paused leaves the task in To do and the time on the day line
- [x] 6.4 Browser at 360 px: Home, Today and the bottom navigation as before, with End in the focus panel
- [ ] 6.5 When archiving: the Purpose of `app-shell`, `home`, `plan-overview` and `day-timeline` still describes the sidebar, the project cards and the old Plan; update them, and write one for `dock` and `roadmap`
