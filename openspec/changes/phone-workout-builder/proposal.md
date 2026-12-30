# Proposal

## Why

Exercises are added to a workout one dropdown trip at a time, cannot be created there, and move with arrow buttons (docs/SPEC.md §6.6a).

## What Changes

- Adding exercises to a workout opens a searchable list where several can be ticked and a new exercise can be created (item 23).
- Exercises are reordered by dragging a handle.

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- The session's own exercise list.

## Capabilities

### Modified Capabilities
- `workouts`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
