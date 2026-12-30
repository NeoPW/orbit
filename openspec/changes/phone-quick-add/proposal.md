# Proposal

## Why

Adding a task opens the full form although a title is usually enough (docs/SPEC.md §6.1).

## What Changes

- On the phone the add button opens a small sheet above the keyboard: a title and chips for Today, Tomorrow, a date and a project; "More" opens the full form with what was entered (item 19).
- `#` suggestions stay.

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- Editing a task.

## Capabilities

### Modified Capabilities
- `mobile-layout`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
