## ADDED Requirements

### Requirement: Task rows on the phone
On the phone a row of To do SHALL have no drag handle: it SHALL start with the checkbox, whose 44 pixel touch area SHALL NOT add a wide gap before the title, followed by the title on one line, shortened with an ellipsis, and below it the project or goal and the deadline on one line. When the line is too narrow, the project or goal name SHALL be shortened and the deadline SHALL stay whole. The rows of "Done today" SHALL line up with them.

#### Scenario: Long project name
- **WHEN** an overdue task of a project with a long name is shown in To do on a 390 pixel wide screen
- **THEN** its details are one line with the shortened project name and "Overdue"

### Requirement: Long press to move a task
On the phone, holding a finger on a row that can be reordered for 400 ms without moving more than 8 pixels SHALL pick it up, with a short vibration and the row visibly lifted; dragging then SHALL move it as dragging by the handle does on the desktop, without scrolling the page except near the top and bottom edges. Moving earlier SHALL scroll as usual. Releasing a picked up row SHALL NOT open the task, tick its checkbox, start focus or show a menu.

#### Scenario: Scroll over a row
- **WHEN** the user puts a finger on a row and swipes up at once
- **THEN** the page scrolls and no row is picked up

#### Scenario: Reorder by long press
- **WHEN** To do reads A, B, C and the user holds C and drags it above A
- **THEN** To do reads C, A, B and no task is opened

#### Scenario: Held and released
- **WHEN** the user holds a row until it lifts and releases it without moving
- **THEN** the order is unchanged and the task popup does not open
