## MODIFIED Requirements

### Requirement: Goal page
Every goal SHALL have a page with its own address (see app-shell). It SHALL show a header with the goal's color, title, progress, date range, a status chip and the deadline badge, then the description and the sections measures, projects, tasks and habits, work, and weekly notes (see weekly-notes). The page SHALL offer Edit and Delete; the status chip SHALL offer the other statuses in a menu and change the status immediately.

#### Scenario: Open from Plan
- **WHEN** the user clicks the goal "Get fit" in Plan's List, or double-clicks it on the Roadmap
- **THEN** the goal page opens with its date range, measures, projects and work, not the edit form

#### Scenario: Complete from the status chip
- **WHEN** the user chooses "Completed" in the status chip of an active goal
- **THEN** the goal's status is completed and it is listed in the Archive

#### Scenario: Missing goal
- **WHEN** the page of a deleted goal is opened
- **THEN** it says the goal was not found
