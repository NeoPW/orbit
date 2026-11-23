## MODIFIED Requirements

### Requirement: Colour themes
The app SHALL offer five dark colour themes: Slate, Forest, Ember, Plum and Graphite. A theme SHALL define the ground, surfaces, border, text, accent, overdue and soon colours, the two levels of item colours (see "Item colours") and the eight project colours of older items; layout, type, spacing and radii SHALL be identical in every theme. The user SHALL be able to switch themes at any time, from the sidebar and from Settings, with the change visible at once on every screen. The choice SHALL be kept on the device, and the app SHALL start in it, without first showing another theme. Slate SHALL be the default.

#### Scenario: Switch live
- **WHEN** the user chooses Forest in the theme switcher while on Plan
- **THEN** Plan is shown in the Forest colours at once, with the same layout

#### Scenario: Kept across restarts
- **WHEN** the user chooses Ember and restarts the app
- **THEN** the app starts in Ember without showing Slate first

#### Scenario: Default
- **WHEN** the app starts on a new installation
- **THEN** it uses Slate

#### Scenario: Contrast in every theme
- **WHEN** any theme is used
- **THEN** text and muted text meet 4.5:1 on its surfaces, and every item colour (each hue at both levels) and each older project colour meets 3:1 on them

### Requirement: Project colour coding
Every project SHALL be shown in its own colour, the same everywhere it appears: a rail and tint on its tile and page header, a coloured chip with its name on its tasks and habits, and a rail on its next steps. A task SHALL take the colour of its project; a task without a project SHALL be neutral. Colour SHALL never be the only carrier of meaning: the project's name is always shown next to its colour.

#### Scenario: Task row
- **WHEN** the task "Rerun benchmarks" of the project "Chapter 4: Evaluation" is listed in To do
- **THEN** the row shows a chip "Chapter 4: Evaluation" in that project's colour

#### Scenario: Same colour on every screen
- **WHEN** the project "Portfolio site" is orange on Home
- **THEN** it is orange on Plan, its project page, its tasks and the focus panel

#### Scenario: Standalone task
- **WHEN** a standalone task is listed
- **THEN** it has no project chip and no rail colour

#### Scenario: Colour follows the theme
- **WHEN** the user switches the theme
- **THEN** every project keeps its hue and level (or its older colour slot) and shows it in the new theme's colours

## ADDED Requirements

### Requirement: Item colours
A project, goal or area colour SHALL be a hue from 0 to 355 degrees in steps of 5 at one of two levels, regular or deep. The theme SHALL decide the lightness and strength of each level. Older stored colours (a project colour slot, or a fixed colour) SHALL keep being shown as before.

#### Scenario: Same hue in every theme
- **WHEN** the project "Garden redesign" has the hue 140 at the deep level and the user switches from Slate to Plum
- **THEN** it is shown in Plum's deep colour of hue 140

#### Scenario: Older colour
- **WHEN** an area has the stored colour `#60A5FA`
- **THEN** it is shown in that colour in every theme

### Requirement: Farthest colour for a new item
A new project, goal or area SHALL get the candidate colour (each hue at each level) whose distance to the nearest colour in use is the largest. Distance is perceptual, measured with the Slate theme's colours. The colours in use are those of active projects for a project, active goals for a goal, and all areas for an area. On a tie, the lower hue wins, and regular wins over deep. The colour SHALL then stay until the user changes it or spreads colours.

#### Scenario: First item
- **WHEN** no area exists and the user creates the area "Family"
- **THEN** it gets hue 0 at the regular level

#### Scenario: Far from the others
- **WHEN** the active projects use five colours and the user creates a project
- **THEN** no candidate colour is farther from its nearest of those five than the new project's colour

#### Scenario: Only active projects count
- **WHEN** a completed project uses a colour
- **THEN** that colour is not counted as in use for a new project

#### Scenario: Kept
- **WHEN** a project's colour was picked and later another project is created or completed
- **THEN** the first project keeps its colour

### Requirement: Colour picker
The forms of projects, goals and areas SHALL choose a colour with a hue strip and a regular/deep switch, showing the chosen colour. The strip SHALL mark the hues that the other items in use of the same kind have. In the form of a new item, the farthest colour (see "Farthest colour for a new item") SHALL be pre-selected. A form showing an item with an older colour SHALL show that colour until the user picks a hue.

#### Scenario: Suggested in a new form
- **WHEN** the user opens "New project"
- **THEN** the picker shows the farthest colour selected and marks the hues of the active projects

#### Scenario: Pick a hue
- **WHEN** the user picks hue 210 at the deep level for "Get fit" and saves
- **THEN** "Get fit" is shown in the deep colour of hue 210
