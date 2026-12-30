# Proposal

## Why

Pressing anything flashes the WebView's blue block, hover styles stay lit after a tap, tooltips and focus rings for mouse and keyboard show up on touch, and the rest timer floats in the middle of the screen (docs/SPEC.md §6.7 (Phone layout)).

## What Changes

- One pressed state for rows, buttons and tiles instead of the tap highlight; hover styles only where the device hovers (item 8).
- Light haptic feedback on completing, checking and long presses on Android (item 8).
- No tooltips, resize handles or focus rings from taps on touch devices (item 9).
- The rest bar sits directly above the bottom navigation (item 6).

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- Sounds.

## Capabilities

### Modified Capabilities
- `mobile-layout`
- `visual-design`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
