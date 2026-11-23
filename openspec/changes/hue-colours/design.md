# Design

## Context

Colours are stored as text:
- `projects.color` and `goals.color` hold a slot key (`pc0`–`pc7`), or for older goals a hex value.
- `areas.color` holds a hex value from `AREA_COLORS`.

`src/core/ui/colors.ts` turns them into CSS:
- `projectColor` (the stored slot, else a slot derived by hashing the project's id)
- `goalColor` (the stored value, else the slot of the goal's position)

Areas pass their hex value straight to the UI (Home, Plan). About 23 CSS rules mix `var(--pc)` into tints and borders with `color-mix(in srgb, …)`. All five themes are dark. `themes.test.ts` checks contrast on the hex tokens in `theme.css`.

## Goals / Non-Goals

**Goals:**
- Enough colours that ~15 active projects look clearly different, while staying theme-aware and readable.
- A pick that is deterministic: the same inputs give the same colour on every device.
- No schema change and no migration. Older values keep rendering.

**Non-Goals:**
- Arbitrary RGB values. A user-chosen RGB can't follow the theme and can break the 3:1 contrast.
- Changing the 23 CSS rules that consume `--pc`.

## Decisions

### 1. Value format: `h<hue>` and `h<hue>d`
The stored value is `h` followed by the hue in degrees (a multiple of 5, from 0 to 355), with a `d` suffix for the deep level, for example `h140` or `h140d`. `colors.ts` parses three kinds of values:
- hue values
- slot keys
- `#RRGGBB`

Anything else counts as no colour.

The value stays text in the existing columns. An older app version reads `h140` as an unknown value: projects then fall back to the derived slot and goals to the position slot. Areas pass the value through as raw CSS, which is invalid in an old version, so the area shows uncoloured until that device is updated. That's acceptable for a single user who updates both apps.

Alternative considered: separate `hue` and `level` columns. They would need a migration and a server schema change for no benefit.

### 2. CSS from a value: OKLCH with theme tokens
Each theme defines four tokens: `--hue-l`, `--hue-c`, `--hue-deep-l` and `--hue-deep-c` (lightness and chroma of the two levels). `itemColor(value)` returns:
- `oklch(var(--hue-l) var(--hue-c) 140)` for `h140`, and the deep tokens for `h140d`
- `var(--pcN)` for a slot
- the hex value for hex

`projectColor`, `goalColor` and a new `areaColor` all use it, and the raw area uses in Home and Plan switch to `areaColor`.

OKLCH keeps the perceived lightness constant across hues, so one lightness value per level gives even contrast. The chroma is chosen so that every hue at both levels stays inside sRGB. `themes.test.ts` converts all 72 hues at both levels to sRGB in each theme and asserts that each one is in gamut and has at least 3:1 contrast on the surfaces. WebKitGTK (2.4x) and current Android WebViews support `oklch()` and `color-mix()` with it.

Alternative considered: HSL. Its lightness isn't perceptual, so yellows would be far brighter than blues at the same value.

### 3. Distance and the farthest pick: pure functions in `colors.ts`
Every colour is converted to OKLab and compared by Euclidean distance:
- hue values use the Slate tokens' numbers, mirrored as constants
- slots use their Slate hex values
- hex values use their own value

`farthestColor(used)` evaluates the 144 candidates (72 hues × 2 levels) and returns the one whose distance to its nearest used colour is largest. Ties go to the lower hue, then regular before deep. With nothing used, the result is `h0`.

`spreadColors(count)` applies `farthestColor` greedily: each next item gets the farthest colour from the ones already assigned. The result for N items is the same list everywhere.

The conversion is about 30 lines of plain TypeScript. **No new package.**

Alternative considered: equal hue spacing (360/N). It ignores that some hue regions look alike (greens), and it can't use the second level.

### 4. Where colours are picked
- **Repositories** pick on create when the input has no colour. `createProject` already does this with `pickSlot`; `createGoal` and `createArea` get the same behaviour. That also covers creation outside the forms, such as quick-add and the review.
- Each repository gets a `list…ColorsInUse` query (active projects, active goals, all areas; when editing, without the item itself).
- **Forms** load the colours in use, pre-select `farthestColor(inUse)` for a new item, and pass the hues in use to the picker as marks. When editing, the form shows the stored colour.

### 5. The picker
`ColorPicker` is rewritten:
- a native `<input type="range">` (0–355, step 5) for keyboard access and arrow keys
- a background gradient built from 13 explicit `oklch` stops, because hue interpolation in gradients is not reliable in WebKitGTK
- small ticks for the marks
- a two-option segmented switch, Regular / Deep
- a preview swatch

The old swatch API and `AREA_COLORS` go away. The component gallery is updated.

### 6. Spread colours: one batch across three tables
`spreadAllColors(db, clock)` lives in `src/features/settings/data/spread-colours.ts`. It loads the active projects, active goals and all areas, each in creation order (`created_at`, then `id`), assigns `spreadColors(n)` per kind, and writes the changed rows in one `db.batch`, so sync carries them like any edit. Settings shows the action under Appearance, asks for confirmation with `ConfirmDialog` and reports the result with a `useMessages()` toast.

## Risks / Trade-offs

- **[A WebView without `oklch`]** Colours would vanish on that device. → Both targets support it today. The browser build runs in current browsers.
- **[Greedy spread is not optimal]** Farthest-point greedy is within a factor of two of the best possible minimum distance, which is enough at 15 items with 144 candidates. The result is also stable and explainable.
- **[Distances measured in Slate only]** Other themes use different level values. → All themes keep the same lightness *order* between the levels, and hue separation carries most of the distance, so the spacing holds roughly in every theme.
- **[Goals without a colour change with their position]** This is the existing behaviour. Any later edit or a spread gives them a fixed colour.
