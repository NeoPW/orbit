# Proposal

## Why

The add button is in the top right corner, the hardest place to reach with one hand (docs/SPEC.md §6.7).

## What Changes

- On the phone the new task button floats at the bottom right above the navigation on Home (item 17); the header has only the date.

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- The form it opens (`phone-quick-add`).

## Capabilities

### Modified Capabilities
- `mobile-layout`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
