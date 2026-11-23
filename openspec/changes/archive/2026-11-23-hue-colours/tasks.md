# Tasks

## 1. Colour model

- [x] 1.1 `src/core/ui/colors.ts`:
  - parse and format `h<hue>` / `h<hue>d`
  - add `itemColor(value)` for hue, slot and hex values (design.md §1–2)
  - add `areaColor`, and make `projectColor` and `goalColor` handle hue values

  Tests in `colors.test.ts` for visual-design "Older colour" and for each value kind; `npx vitest run src/core/ui` passes
- [x] 1.2 Same file: the OKLab conversion, the distance, `farthestColor(used)` and `spreadColors(count)` (design.md §3). Tests for visual-design "First item" (hue 0 regular), "Far from the others" (brute-force check over all candidates) and the tie rule; tests pass
- [x] 1.3 `src/core/ui/theme.css`: `--hue-l`, `--hue-c`, `--hue-deep-l` and `--hue-deep-c` for all five themes. `themes.test.ts` checks that all 72 hues at both levels are in sRGB gamut and meet 3:1 on every surface in every theme (visual-design "Contrast in every theme"); `npx vitest run src/core/ui` passes

## 2. Picker and forms

- [x] 2.1 `src/core/ui/components/ColorPicker.tsx` + CSS: the hue range with a gradient of explicit stops, marks for the hues in use, a Regular/Deep switch and a preview (design.md §5). Remove `AREA_COLORS` (`src/core/ui/palette.ts`) and update `src/app/dev/ComponentGallery.tsx`. Check in the browser that the strip, the marks and the keyboard (arrow keys) work
- [x] 2.2 Projects:
  - `projects-repository.ts`: `listProjectColorsInUse` (active projects) and the pick on create with `farthestColor`, replacing `pickSlot`
  - `ProjectSheet.tsx`: pre-select the suggestion and pass the marks

  Tests for projects "Colours differ" and visual-design "Only active projects count" and "Kept"; `npx vitest run src/features/projects` passes
- [x] 2.3 Goals:
  - `goals-repository.ts`: `listGoalColorsInUse` and the pick on create
  - `GoalSheet.tsx`: no Auto, the suggestion pre-selected

  Tests for goals "New goal" and "Goal without a colour"; `npx vitest run src/features/goals` passes
- [x] 2.4 Areas:
  - `areas-repository.ts`: `listAreaColorsInUse` and the pick on create
  - `AreaSheet.tsx`: the new picker
  - Home, `ProjectsWithoutGoalSection.tsx` and `AreasSection.tsx` show areas through `areaColor`

  Test for areas "Colour far from the other areas" at the repository level; `npx vitest run src/features/areas` passes

## 3. Spread colours

- [x] 3.1 `src/features/settings/data/spread-colours.ts`: `spreadAllColors(db, clock)` gives active projects, active goals and all areas their spread colours in creation order, in one batch (design.md §6). Tests for settings "Shared colours split up", "Inactive projects kept" and "the same result twice"; `npx vitest run src/features/settings` passes
- [x] 3.2 Settings → Appearance: a "Spread colours" button with a `ConfirmDialog` confirmation and a toast. Check in the browser that settings "Cancel" changes nothing and that confirming recolours Home and Plan

## 4. Docs

- [x] 4.1 Update docs/SPEC.md:
  - §4: the Area, Goal and Project `color` fields
  - §6.7: Colour themes and Colour coding (hue and level, the farthest pick, the picker, Spread colours)

  Verify that no text still says "eight project colours" or "least used slot" for new items

## 5. Verification

- [x] 5.1 `npm run check` passes
- [x] 5.2 Verify in the desktop app (`npm run desktop`, WebKitGTK) and the browser:
  - the picker in the project, goal and area forms
  - the oklch colours in tiles, chips and rails in all five themes
  - older slot colours unchanged
  - Spread colours on the real data gives clearly different colours to the active projects
- [x] 5.3 Verify sync with the local server (`npm run server:dev`): spread colours on one client, sync the other, and check that the same colours show
