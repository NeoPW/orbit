## MODIFIED Requirements

### Requirement: Forms in sheets
Forms to create or edit goals, measures, projects, tasks, habits and areas SHALL open in an opaque sheet over the current screen: in a window 640 pixels and wider a side sheet on the right, on the phone a bottom sheet (see mobile-layout, "Bottom sheets on the phone"); the screen behind it SHALL NOT be usable while it is open. A sheet SHALL show the form's title, Save, Delete when editing, and scroll when the form is longer than the window. Enter in a single-line field SHALL save. Escape or closing the sheet without saving SHALL discard the changes, on the phone after asking (see mobile-layout, "Discarding changes on the phone").

#### Scenario: Wide screen
- **WHEN** the user chooses "New goal" on the Plan screen
- **THEN** the goal form opens as a side sheet on the right and the URL does not change

#### Scenario: Phone
- **WHEN** the project form is opened in a window 500 pixels wide
- **THEN** the project form opens as a bottom sheet over the full window width and the URL does not change

#### Scenario: Enter saves
- **WHEN** the user types a title in the sheet's title field and presses Enter
- **THEN** the form is saved and the sheet closes

#### Scenario: Escape discards
- **WHEN** the user changes a project's title in its side sheet and presses Escape
- **THEN** the sheet closes and the project keeps its old title

#### Scenario: Discard by closing
- **WHEN** the user changes a project's title in its side sheet and closes the sheet without saving
- **THEN** the project keeps its old title

### Requirement: Menus
Status chips and overflow actions SHALL open a small menu: next to them in a window 640 pixels and wider, as a bottom sheet on the phone (see mobile-layout, "Menus and pickers on the phone"). A menu SHALL be usable with the keyboard (arrow keys move, Enter chooses, Escape closes and returns focus to its button) and SHALL close when clicking outside it.

#### Scenario: Status chip menu
- **WHEN** the user clicks a project's status chip on the desktop
- **THEN** a menu offers the other statuses next to the chip

#### Scenario: Escape
- **WHEN** a menu is open and the user presses Escape
- **THEN** the menu closes and focus is back on the chip
