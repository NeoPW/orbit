# Proposal

## Why

Dates read as 30-12-2026 and times are typed as HH:mm (docs/SPEC.md §6.7).

## What Changes

- On the phone dates read as "Today", "Tomorrow", "Yesterday" or "7 Nov" (with the year when it is another one) (item 20).
- Date fields open a calendar with days of at least 44 px and shortcuts for Today and Tomorrow; time fields open an hour and minute wheel.

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- Date format on the desktop (dd-mm-yyyy).

## Capabilities

### Modified Capabilities
- `app-shell`
- `mobile-layout`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
