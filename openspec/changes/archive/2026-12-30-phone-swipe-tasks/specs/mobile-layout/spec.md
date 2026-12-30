## ADDED Requirements

### Requirement: Swipe a task row
On the phone, swiping a task row right SHALL complete the task as its checkbox does, and swiping it left SHALL open the sheet for its date (see tasks, "Change the date from a sheet"). While the row moves, "Done" with a check or "Date" with a calendar SHALL show behind it. A release past 35% of the row's width, or a quick flick, SHALL act, with one short vibration when that width is crossed; a release below SHALL return the row. Vertical movement SHALL scroll, a touch starting within 24 pixels of the left or right screen edge SHALL NOT swipe, a picked up row SHALL NOT swipe, and a swipe SHALL NOT open the task. The desktop layout has no swiping.

#### Scenario: Swipe right
- **WHEN** the user swipes "Book venue" right past the threshold and releases
- **THEN** it is completed with an Undo offer and leaves To do

#### Scenario: Next step cancelled
- **WHEN** the user swipes right the last next step of a project and cancels the next-step prompt
- **THEN** the task stays open and its row returns

#### Scenario: Short swipe
- **WHEN** the user drags a row slowly a few pixels past the direction lock and releases
- **THEN** the row returns, nothing changes and the task does not open

#### Scenario: From the screen edge
- **WHEN** the user swipes starting 10 pixels from the left screen edge
- **THEN** no row moves
