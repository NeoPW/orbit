# Proposal

## Why

A task's project link opens the desktop project page on the phone (docs/SPEC.md §6.2).

## What Changes

- On the phone a project opens as a simple screen: top bar, status, deadline, its open tasks with Add task, and its description; Edit in the ⋮ menu.
- The goal is shown as text; the goal page stays a desktop screen.
- A tapped project notification opens the project over Home.

Out of scope:
- The desktop layout (640 px and wider) and its keyboard use stay as they are.
- Project habits, log and weekly notes on the phone, and an overview of all projects.

## Capabilities

### Modified Capabilities
- `project-detail`
- `mobile-layout`
- `notifications`

## Impact

- UI only; no schema, sync or server change, no new packages.
- docs/SPEC.md is updated when the change is archived, after the user has tried it on the phone.
