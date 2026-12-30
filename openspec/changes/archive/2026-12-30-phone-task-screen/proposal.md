# Proposal

## Why

A task opens in a full-screen popup with an "Open page" button to a second, identical screen without a back button (docs/SPEC.md §6.3).

## What Changes

- On the phone a task opens as one screen at its own address, with the top bar (item 18).
- Complete and Start focus sit at the bottom; Edit, next step and Delete are in the ⋮ menu; "Log work" appears once.

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- The popup and page on the desktop.

## Capabilities

### Modified Capabilities
- `tasks`
- `mobile-layout`
- `notifications`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
