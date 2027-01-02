## MODIFIED Requirements

### Requirement: Plan layout
The Plan screen SHALL offer two views, switched in its header: Roadmap (see roadmap), shown first, and List. Below 640 pixels window width only List SHALL be offered. List SHALL be one page, limited to a readable width, with the sections Goals, Projects without a goal, Backlog, Habits, Areas and Archive and an index that jumps to a section. In List, clicking a goal or project SHALL open its page (see app-shell, "Detail page addresses"); in both views clicking a task SHALL open it in the task popup (see tasks, "Task popup"), never an edit form. Going back from a page SHALL return to Plan in the view it had.

#### Scenario: Plan opens with the Roadmap
- **WHEN** the app was just started and the user opens Plan
- **THEN** the Roadmap is shown, and List is one click away

#### Scenario: Open a project page
- **WHEN** the user clicks a project in the Backlog
- **THEN** the project's page opens, and going back shows Plan's List again

#### Scenario: Jump to a section
- **WHEN** the user clicks "Archive" in the index of List
- **THEN** the Archive section is scrolled into view

#### Scenario: Wide window
- **WHEN** List is shown in a 1600 pixel wide window
- **THEN** its content is limited to a readable width and no text runs across the full window

### Requirement: Create from Plan
Plan's header SHALL, in both views, offer "New" with a menu to create a goal, a project, a task or a habit; the chosen form SHALL open in a sheet over Plan. Each page SHALL offer Edit, which opens its form in a sheet. Measures SHALL be added on the goal page or in the roadmap's inspector.

#### Scenario: Create from Plan
- **WHEN** the user chooses "New" → "Project" in Plan
- **THEN** the project form opens in a sheet over Plan

#### Scenario: Edit from the page
- **WHEN** the user clicks a goal in the List and then Edit on its page
- **THEN** the goal's edit form opens in a sheet

#### Scenario: Measure in the goals list
- **WHEN** the user clicks a measure in the Goals section
- **THEN** the page of its goal opens
