# Proposal

## Why

Projects, goals and areas choose from only eight colours (eight theme slots, or eight fixed hex colours for areas). With about 15 active projects, many projects share a colour even though new ones get the least used slot (feedback: "some kind of nice automatic color picker for projects and so on"). Telling projects apart by colour needs far more colours. A new item should also get one that is clearly different from the ones already in use, and keep it.

## What Changes

- **Colours.** A project, goal or area colour becomes a hue (0–355° in steps of 5) at one of two levels, regular or deep. Each theme defines what the two levels look like (lightness and strength), so every colour fits the theme and stays readable (docs/SPEC.md §4 Area/Goal/Project, §6.7).
- **Automatic pick.** A new project, goal or area gets the candidate colour farthest from the colours in use by the same kind:
  - projects: active projects
  - goals: active goals
  - areas: all areas

  "Farthest" is measured perceptually. The form shows this choice pre-selected. Once a colour is assigned, it never changes automatically.
- **New colour picker.** A hue strip with the two levels and a preview, marking the hues the other items of that kind already use. It replaces the eight swatches in the project and goal forms and the fixed area palette.
- **Goals lose "Auto".** **BREAKING:** the position-based Auto colour is removed. A goal without a colour keeps its position colour until it is given one, by the form or by spreading.
- **"Spread colours" in Settings.** After confirmation, this gives active projects, active goals and all areas new, well-separated colours in one batch, which then syncs.
- **Older values keep working.** The `pc0`–`pc7` slots and older hex colours still show as before. The `color` columns stay text; no schema change.

Out of scope:
- Habit colours, and colours for other items.
- Light themes.
- Automatically recolouring items when their status changes, or on startup.
- Keeping colours apart across kinds (a project and a goal may share a colour).

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `visual-design`: "Colour themes" defines the two levels of item colours; the theme scenario of "Project colour coding" follows hue and level; new "Item colours", "Farthest colour for a new item" and "Colour picker".
- `projects`: "Project colour" (eight slots, least used) is replaced by "Project colour pick".
- `goals`: "Goal color swatches" (with Auto) is replaced by "Goal colour".
- `areas`: "Create area" pre-selects the farthest colour from the other areas.
- `settings`: new "Spread colours" action.

## Impact

- `src/core/ui/colors.ts`:
  - parses `h<hue>` and `h<hue>d` next to slots and hex
  - turns a colour into CSS (`oklch(...)` with the theme's level tokens)
  - picks the farthest candidate and spreads a list (pure, with tests)
- `src/core/ui/theme.css`: per theme, the lightness and chroma of the two levels; the slot colours stay for older values. `src/core/ui/themes.test.ts` checks 3:1 contrast for every hue at both levels.
- `src/core/ui/components/ColorPicker.tsx`: the hue picker.
- Forms and repositories:
  - `ProjectSheet`, `GoalSheet`, `AreaSheet`
  - the projects, goals and areas repositories (the pick on create, the spread batch)
  - Settings (the new action)
- Places that show an area's raw colour (Home, Plan) go through the shared colour-to-CSS function.
- No migration, no new packages. Older app versions that don't know the `h…` format show the derived or palette colour instead.
