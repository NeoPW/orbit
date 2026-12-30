# Proposal

## Why

To do starts below the first screen: the focus form and the empty note take the top half of Home (docs/SPEC.md §6.1, §6.7).

## What Changes

- On the phone the focus field and Start share one line, and today's note is a single line until it is tapped or has text (item 13).
- Order: date, focus, note, habits, To do, Done today, with tighter spacing, so To do starts on the first screen.

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- Task rows, habit rows and the add button (own changes).

## Capabilities

### Modified Capabilities
- `mobile-layout`
- `daily-notes`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
