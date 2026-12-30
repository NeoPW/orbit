# Proposal

## Why

Forms, menus and pickers are desktop side sheets and popovers: a question of one sentence fills the screen, the keyboard covers Save, and closing a half-filled form drops it without asking (docs/SPEC.md §6.7 (Phone layout)).

## What Changes

- On the phone every `Sheet` is a bottom sheet as high as its content (at most 92 % of the screen) with a grab handle that can be dragged down to close (item 10).
- Menus, dropdowns, the calendar and confirmations open as bottom sheets on the phone (item 10).
- Save stays above the on-screen keyboard; the Enter key is labelled for what it does (item 4).
- Closing a form with changes asks "Discard changes?" (item 7).
- All of them register with Back (`useBackLayer`).

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- The content of the forms.

## Capabilities

### Modified Capabilities
- `mobile-layout`
- `visual-design`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
