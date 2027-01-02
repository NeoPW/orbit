# Proposal

## Why

The experiment branch tried several redesigns of the desktop app. Four of its features are worth keeping: the dock, the Day line Home, the Roadmap in Plan and ending a focus session without completing its task. They still run as switchable experiments beside the old screens, without specs. This change makes them the app, and removes the experiment scaffolding and the screens they replace.

## What Changes

- **Dock:** an upright icon dock at the left replaces the sidebar at 640 px and wider. Besides the destinations it holds Search, a New menu, and the focus session (or "Start focus" with a launcher) on every screen. `F` opens the launcher over the current screen; on Home it still goes to Home's field.
- **Day line Home:** today's work as a horizontal line across the top, a "Now" card below it (the session, or the first To do task with Start focus, Complete and "Not now"), beside it To do, the habits and the active projects as short entries. The project cards with up to three tasks and the vertical Today timeline leave the desktop Home.
- **Roadmap:** Plan opens with a calendar of goals, projects and due dates, showing each goal's pace, with an inspector beside it. Today's Plan stays complete as the List view.
- **End a session:** logs the running time, ends the session and leaves the task open. Already built and tried on this branch, except for its button in the dock.
- **Two gaps of the experiments are closed:** the dock gets End, and the Roadmap's keys appear in the `?` overlay.
- **Removed:** the sidebar, the experiment switcher (flask), "Design experiments" in Settings and everything in `src/experiments/`.

Out of scope: colours, type and themes; motion; the look of focus mode; the phone layout, except End in its focus panel; changing dates by dragging on the Roadmap; any change to the data model or sync.

**Size:** this is well over the usual limit of about 5 delta specs and 15 tasks. It is one change on purpose: the features are built and were judged together. The task groups are independent enough to be applied and committed one at a time.

## Capabilities

### New Capabilities

- `dock`: navigation, Search and New, the focus launcher and the session in the dock
- `roadmap`: the calendar of goals, projects and due dates, with pace and inspector

### Modified Capabilities

- `home`: layout, Now card, active projects as entries
- `day-timeline`: the horizontal day line on Home (the phone's Today and the week summary keep the vertical timeline)
- `plan-overview`: the views Roadmap and List
- `work-timer`: End a session
- `keyboard-shortcuts`: `F`, `E`, the Roadmap keys
- `command-palette`: End
- `app-shell`, `mobile-layout`, `visual-design`: the dock instead of the sidebar; End on the phone
- `goals`, `project-detail`, `tasks`, `workouts`: single sentences that name the sidebar or a click in Plan

## Impact

- Code: `src/app/` (shell, dock, shortcuts), `src/features/home`, `timeline`, `plan`, `timer`, `palette`, `settings`; `src/experiments/` is removed
- No schema change, no migration, no new package; sync is unaffected
- docs/SPEC.md: §5 "Timer and focus", §6 (destinations), §6.1 Home, §6.3 (popup), §6.4 Plan, §6.6a, §6.7 (shortcuts, palette, themes, phone layout)
