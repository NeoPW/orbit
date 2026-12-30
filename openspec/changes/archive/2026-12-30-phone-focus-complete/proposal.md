# Proposal

## Why

Completing a focus session on the last next step asks two questions in two dialogs, and the confirmation hides behind the second (docs/SPEC.md §5 (Timer and focus)).

## What Changes

- On the phone one sheet asks what got done and, when it applies, for the next step (item 21).

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- The two dialogs on the desktop.

## Capabilities

### Modified Capabilities
- `work-timer`
- `mobile-layout`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
