# Proposal

## Why

Completing or postponing a task needs precise taps or opening it (docs/SPEC.md §6.1).

## What Changes

- On the phone, swiping a task right completes it and swiping it left opens a sheet to change its date: Today, Tomorrow, Next week, another date, no date (item 15).
- Nothing starts from the screen edges, which belong to Android's Back gesture.

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- Swiping habits or other rows.

## Capabilities

### Modified Capabilities
- `mobile-layout`
- `tasks`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
