## Why

Log work asks for a start time and a duration in minutes, so the user has to work out how long something took. People know when they started and when they stopped. And the day line already shows the day's hours, but work cannot be entered there.

## What Changes

- **Start and end instead of a duration.** Log work (from Home, the dock, `L`, the palette, a project, a task and the phone) and the entry editor have the fields Start and End. The length follows from them and is shown below, for example "1 h 15 min".
- In Log work, End already holds the current time, so entering only the start is enough for work that has just ended. Without a start, work is logged without a length, as now: "Log work", then the project, stays two clicks.
- **Drag on the day line to log work.** Dragging over a free part of the day line, up to the current time, marks a time range in steps of 5 minutes. Letting go opens Log work with that start and end; choosing the project or task saves it.
- **Log work for an earlier day.** Log work has a Day field, set to today. The phone's Today screen offers Log work on past days too, for the day shown.
- Work over midnight can be entered with both times (23:00 to 00:30).

Decisions:
- An entry keeps storing one time and its minutes. Start and end are converted when saving, so there is no migration, nothing changes for sync, and existing entries can be edited right away.
- Saving an entry whose times were not changed leaves its stored time and minutes untouched.

Product spec: `docs/SPEC.md` §6.1 (day line, entry editor, Log work) changes with this.

Out of scope:
- Moving or resizing existing blocks by dragging
- Dragging on the vertical timelines (the phone's Today, the week in the review)
- Moving an existing entry to another day
- The duration of a habit and the time limit of a focus session: both are planned lengths and stay in minutes

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `work-log`: start and end replace start and duration in Log work and in the entry editor
- `day-timeline`: dragging on the day line opens Log work for that time; the phone's Today offers Log work on past days
- `tasks`: Log work on a task takes a start and an end

## Impact

- `src/features/work-log/` (domain, `LogWorkSheet`, `EntryEditor`, a shared pair of time fields)
- `src/features/timeline/` (`day-line.ts`, `DayLine`, `TodayScreen`)
- `src/core/ui/components/DateField.tsx`: the phone's shortcuts offer Yesterday instead of Tomorrow for a day in the past
- No schema change, no new packages
