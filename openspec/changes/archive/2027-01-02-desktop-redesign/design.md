# Design

## Context

The features exist in `src/experiments/{dock,daybreak,roadmap}/` and were approved as they look and behave. They are attached through a registry, `data-exp-*` attributes on `<html>`, `data-ui` hooks in the shared components and `HomeScreen`'s `arrange` prop. End is already regular code in `src/features/timer/`.

## Goals / Non-Goals

**Goals:** the same look and behaviour as on the branch, as regular code without switches.
**Non-Goals:** redesigning them again, or keeping the old desktop screens as an option.

## Decisions

### 1. Move the code, do not rewrite it

| From `src/experiments/` | To |
|---|---|
| `dock/` | `src/app/dock/`; the destination list of `Sidebar.tsx` becomes `src/app/destinations.ts` |
| `daybreak/ribbon.ts`, `data.ts`, `DayRibbon` | `src/features/timeline/domain/day-line.ts`, `data/day-line-loader.ts`, `ui/DayLine` |
| `daybreak/DaybreakHome`, `NowCard` | `src/features/home/ui/DesktopHome`, `NowCard` |
| `roadmap/roadmap.ts`, `data.ts` | `src/features/plan/domain/roadmap.ts`, `data/roadmap-loader.ts` |
| `roadmap/*.tsx` | `src/features/plan/ui/roadmap/`; `RoadmapScreen` becomes the new `PlanScreen`, `ListView` stays beside it |

Use `git mv`, so the history stays readable. Their tests move along. `Sidebar`, the old `PlanScreen`, `TodayTile` and the project cards are deleted; `DayTimeline` stays for the phone and the week summary.

### 2. One Home with two arrangements
`HomeScreen` keeps the behaviour (data, keys, dragging, sheets) and passes its blocks to `DesktopHome` or to the phone's column. This replaces the optional `arrange` prop. The mark of the Now task in To do becomes a prop of the task row instead of an attribute set on the DOM.

### 3. Global rules become component styles
The rules under `html[data-exp-*]` move into the CSS modules of the shell and the screens: the 72 px dock column, 1440 px for Home and Stats, full width for the Roadmap, other pages centred at their present width. The `data-ui` hooks go.

### 4. Requests instead of simulated keys
The dock's Search sends a `Ctrl+K` event today, and the launcher catches `F` before the app does. Both become requests in `src/app/shortcuts/requests.ts`, as for Home's focus field. `ShortcutProvider` decides what `F` does: focus mode while a session runs, Home's field on Home and on the phone, else the launcher.

### 5. Roadmap keys in the shortcut table
`keys.ts` gets the scope `plan` and the group "Plan". The keys within the calendar (arrows, Home, End, Enter) depend on the focused row and stay handled there; they are in the table for the overlay only.

## Risks / Trade-offs

- **Habits of use:** the sidebar's labels and the project cards' tasks are gone. → Tooltips name every icon; the tasks are in To do and below its toggle.
- **No way back by a switch.** → The old screens stay in git. The task groups are separate commits, so one can be reverted.
- **Leftover setting:** the `orbit-experiments-*` keys stay in the local storage of devices that ran the branch. They are harmless and get no clean-up code.

## Migration Plan

Apply on `experiment/desktop-redesign`, then merge the branch into `main` with a merge commit: that keeps every experiment in the history, as was asked at the start, including those that were reverted.
