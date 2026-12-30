# Proposal

## Why

Habit chips have different widths on the phone, so checks and start buttons never line up (docs/SPEC.md §6.1).

## What Changes

- On the phone habits due today are full-width rows: check, title with its project, start button at the right edge (item 16).

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- Habit chips on the desktop.

## Capabilities

### Modified Capabilities
- `mobile-layout`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
