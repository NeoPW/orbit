# Proposal

## Why

Settings are desktop form tiles, and a failed sync is only visible after scrolling to the bottom (docs/SPEC.md §6.6).

## What Changes

- On the phone settings are grouped rows with their value at the right; a row opens its choice or field in a sheet (item 24).
- A failed sync shows as a dot on the Settings tab and as the first row in Settings.

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- New settings.

## Capabilities

### Modified Capabilities
- `settings`
- `mobile-layout`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
