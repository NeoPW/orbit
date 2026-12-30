# Proposal

## Why

Task rows waste width on an empty gap and a tiny drag handle, and wrap their details to a third line (docs/SPEC.md §6.1).

## What Changes

- On the phone a task row has no handle and no gap after the checkbox; project and deadline stay on one line, the project shortened first (item 14).
- A long press on a row picks it up for dragging, with haptic feedback; scrolling still works.

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- Swiping (`phone-swipe-tasks`).

## Capabilities

### Modified Capabilities
- `mobile-layout`
- `home`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
