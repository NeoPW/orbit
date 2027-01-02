# Proposal

## Why

There is no way to stop working on something without finishing it. Complete marks the task done, Discard throws away the running time, and Pause leaves the session in Home's focus panel until another one is started. Someone who is done for now wants the time kept, the task left open and the focus panel empty.

## What Changes

- A new action **End** for the focus session: it logs the running stretch without a note, ends the session and leaves the task open (and a habit unchecked). A paused session just ends, as its time is logged already. It asks nothing.
- End is offered next to Pause or Resume and Complete in Home's focus panel (running and paused) and in focus mode, in the command palette, and with the key `E` on Home and in focus mode.
- Afterwards Home's focus panel is empty: the text field and Start. From focus mode, End returns to the previous screen like Complete.

Out of scope: any change to Complete, Discard or Pause; a note when ending; an action in the Android notification; the redesign experiments (the dock gets its End button with the change that adds the dock).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `work-timer`: the new action, and where the focus panel and focus mode show it
- `keyboard-shortcuts`: `E` on Home and in focus mode
- `command-palette`: the session entry "End"
- `mobile-layout`: the button row of a running session on the phone

## Impact

- Code: `src/features/timer/` (repository, session actions, focus panel, focus mode), `src/app/shortcuts/`, `src/features/palette/entries.ts`
- No schema change, no migration, no new package; sync is unaffected (the session is soft-deleted as with Complete)
- docs/SPEC.md: §5 "Timer and focus", §6 "Focus mode" and Home's focus panel, §6.7 "Keyboard shortcuts" and "Command palette"
