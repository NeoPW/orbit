## ADDED Requirements

### Requirement: Choosing exercises for a workout
The workout form's "Add exercise" SHALL open a sheet with a search field, "New exercise", and the exercises not yet in the workout, each with its name and type. Tapping a row SHALL tick or untick it, ticks SHALL stay while searching, and one button SHALL add the ticked exercises to the end of the list in the order they were ticked. The search field SHALL NOT take the focus by itself. "New exercise" SHALL open the exercise form, with the search text as its name when nothing matches; the created exercise SHALL come back ticked.

#### Scenario: Several at once
- **WHEN** the user ticks Bench press, Dips and Plank and taps "Add 3 exercises"
- **THEN** the three are added to the workout in that order

#### Scenario: New exercise from the search
- **WHEN** the user searches "Ring row", nothing matches, and creates it through "New exercise" as bodyweight
- **THEN** the form starts with the name "Ring row" and the sheet shows Ring row ticked

#### Scenario: Nothing to choose
- **WHEN** every exercise is already in the workout
- **THEN** the sheet says so and still offers "New exercise"

## MODIFIED Requirements

### Requirement: Order of a workout's exercises
In the workout form, added exercises SHALL go to the end of the list, and each exercise SHALL be removable with one tap and movable to any place by dragging its handle. With a keyboard or screen reader, Alt+Up and Alt+Down on the handle SHALL move it one place, and the new place SHALL be announced. "Superset with next" SHALL stay with its exercise when it moves; removing an exercise links the one linked with it to the following one; the last exercise SHALL never be linked.

#### Scenario: Move up
- **WHEN** the workout lists Bench press, Overhead press, Dips and the user drags Dips above Overhead press and saves
- **THEN** the workout's exercises are Bench press, Dips, Overhead press

#### Scenario: Keyboard move
- **WHEN** the user presses Alt+Up on the handle of Dips, the third of three
- **THEN** Dips is second, keeps the focus, and "Dips moved to place 2 of 3" is announced

#### Scenario: Linked exercise moved to the end
- **WHEN** an exercise with "Superset with next" is moved to the last place
- **THEN** it is no longer linked
