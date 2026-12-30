## MODIFIED Requirements

### Requirement: Quick add task
The phone SHALL offer a quick-add button on Home that opens the new task form (title, optional due date and assignment) in a bottom sheet; saving a task with only a title SHALL be possible, and the keyboard's Enter key SHALL save it. The project suggestions after `#` in the title (see tasks, "Project suggestions in the new task title") SHALL be shown above the on-screen keyboard and be picked with a tap.

#### Scenario: Add by title
- **WHEN** the user taps the quick-add button, types "Call the bank" and presses Enter
- **THEN** the standalone task "Call the bank" is created and appears in To do

#### Scenario: Project by tap
- **WHEN** the user types "Update CV # port" in the quick-add title, taps the suggestion "Portfolio site" and presses Enter
- **THEN** the task "Update CV" is created in "Portfolio site"

## ADDED Requirements

### Requirement: Bottom sheets on the phone
On the phone a form SHALL open as a bottom sheet with rounded top corners, a grab handle, a header with its title and a close button, a scrolling body and a footer with a full-width Save (and Delete beside it when editing). The sheet SHALL be as high as its content, at most 92 % of the visible height. It SHALL close by the close button, a tap on the scrim, Back, or dragging the handle or header down by more than a quarter of its height or with a quick flick; a shorter drag SHALL spring back. With reduced motion it SHALL NOT slide.

#### Scenario: Short form
- **WHEN** the user opens a form with one field on the phone
- **THEN** the sheet covers only the lower part of the screen

#### Scenario: Drag to close
- **WHEN** the user drags an unchanged sheet's header down by half its height and lets go
- **THEN** the sheet closes

#### Scenario: Short drag
- **WHEN** the user drags the header down a little, slowly, and lets go
- **THEN** the sheet returns to its place

### Requirement: Sheets above the keyboard
While the on-screen keyboard is open, sheets and dialogs with a text field SHALL stay above it, so that Save is visible. In a form that Enter saves, the keyboard's Enter key SHALL be labelled as done (or go where it starts something).

#### Scenario: Save with the keyboard open
- **WHEN** the user types in the title field of the new task sheet
- **THEN** the Save button is visible above the keyboard

### Requirement: Discarding changes on the phone
When the user changed a field of a form on the phone, every way of closing it without saving SHALL first ask "Discard changes?"; "Discard" closes the form, cancelling returns to it. A form without changes, and sheets that only pick or type one value, SHALL close without asking.

#### Scenario: Changed form
- **WHEN** the user types a title in the new task sheet and presses Back
- **THEN** "Discard changes?" is asked and the sheet stays until "Discard" is chosen

#### Scenario: Unchanged form
- **WHEN** the user opens a task form and taps the scrim
- **THEN** the sheet closes without a question

### Requirement: Menus and pickers on the phone
On the phone menus, dropdowns and the calendar SHALL open as bottom sheets with rows at least 48 pixels high (calendar days at least 44 pixels), the current choice marked, and close by a choice, a tap on the scrim, dragging down or Back. Confirmations and the other dialogs SHALL close with Back as if cancelled, and a confirmation's actions SHALL be at least 48 pixels high.

#### Scenario: Back closes a menu first
- **WHEN** the menu of a workout session is open and the user presses Back
- **THEN** the menu closes and the session stays open

#### Scenario: Dropdown in a form
- **WHEN** the user opens "Assigned to" in the task sheet and taps a project
- **THEN** the list closes, the project is chosen and the task sheet stays open
