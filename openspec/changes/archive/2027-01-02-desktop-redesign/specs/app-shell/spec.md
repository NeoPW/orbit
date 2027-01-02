## MODIFIED Requirements

### Requirement: Detail page addresses
Every goal, project and task SHALL have its own page at `/goals/<id>`, `/projects/<id>` and `/tasks/<id>`. The guided review, a past review and last week's summary SHALL have the paths `/review/flow`, `/review/history/<id>` and `/review/last-week`. While a detail page is shown, the navigation SHALL mark the destination it belongs to: Plan for goals, projects and tasks, Review for the review pages.

#### Scenario: Reload a project page
- **WHEN** the page of the project "Thesis" is open and the user reloads
- **THEN** the page of "Thesis" is shown again

#### Scenario: Navigation on a task page
- **WHEN** the user opens a task page from Home
- **THEN** the dock marks Plan as selected

#### Scenario: Back to the list
- **WHEN** the user opens a goal page from Plan and goes back
- **THEN** Plan is shown

## REMOVED Requirements

### Requirement: Sidebar navigation
**Reason**: The dock replaces the sidebar.
**Migration**: See dock, "Dock navigation". The destinations, their order, addresses and shortcuts stay the same.
