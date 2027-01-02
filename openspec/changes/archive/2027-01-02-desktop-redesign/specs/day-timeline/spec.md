## ADDED Requirements

### Requirement: Day line on Home
At 640 pixels and wider, Home SHALL show today's timeline as a horizontal line of hours, from left to right, with the work, colours, merging, hours and click behaviour of this spec. It differs in these points: blocks lie along the line and show their title as far as their width allows, overlapping blocks lie above each other, and entries without a duration are ticks on the line, a habit check marked with a check. Ticks close to each other SHALL be moved apart so each can be clicked. A label SHALL mark the current time, and the line SHALL extend to hold it. Title, project, time range, duration and note SHALL show when a block or tick is hovered or focused.

#### Scenario: Block position
- **WHEN** the axis runs 06:00–22:00 and a timer entry ran 10:00–12:00
- **THEN** its block starts at a quarter of the line and covers an eighth of it

#### Scenario: Two at once
- **WHEN** one block runs 10:00–11:00 and another 10:30–11:30
- **THEN** both are fully visible, one above the other

#### Scenario: Habits checked together
- **WHEN** three habits are checked at 07:10
- **THEN** three ticks with a check stand beside each other near 07:10

#### Scenario: Late evening
- **WHEN** it is 23:20 and no work was logged after 22:00
- **THEN** the line runs to 24:00 and marks 23:20

#### Scenario: Running session
- **WHEN** a session started at 09:00 and it is 09:20
- **THEN** a block marked as running ends at the current time and grows with it

#### Scenario: Nothing logged
- **WHEN** no work was logged today
- **THEN** the line shows its hours, the current time and "Nothing logged yet"
