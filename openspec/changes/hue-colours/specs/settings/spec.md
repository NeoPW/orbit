## ADDED Requirements

### Requirement: Spread colours
The Appearance section SHALL offer "Spread colours". After the user confirms, it SHALL give new colours to the active projects, the active goals and all areas, in one change that syncs. Within each kind, the items SHALL be coloured in the order they were created, each getting the farthest colour from those given before it (see visual-design, "Farthest colour for a new item"). The same items SHALL get the same colours on every device. Other projects and goals SHALL keep their colours.

#### Scenario: Shared colours split up
- **WHEN** 15 active projects share 8 colours and the user spreads colours and confirms
- **THEN** no two active projects share a colour

#### Scenario: Inactive projects kept
- **WHEN** a completed project has a colour and the user spreads colours
- **THEN** the completed project keeps its colour

#### Scenario: Cancel
- **WHEN** the user chooses "Spread colours" and cancels the confirmation
- **THEN** no colour changes
