# Proposal

## Why

Back closes the whole app while a task or form is open and loses what was typed, leaves menus open over another screen, and walks through every visited tab; screens switch without any transition and forget their scroll position (docs/SPEC.md §6.7 (Phone layout)).

## What Changes

- Back closes the topmost open layer, then goes up one screen, then to Home, and from Home puts the app in the background without ending it (items 1, 2, 12).
- After a workout is finished, Back from its summary goes to Workouts (item 3).
- The Android app is locked to portrait (item 5).
- Detail screens slide in and out, tabs fade; tabs keep their scroll position (items 11, 12).
- A shared top bar with a back button for detail screens on the phone.

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- Predictive back animations.

## Capabilities

### Modified Capabilities
- `mobile-layout`
- `app-platforms`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
