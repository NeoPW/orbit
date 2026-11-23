## ADDED Requirements

### Requirement: Project colour pick
A project SHALL have a colour (see visual-design, "Item colours"). A new project SHALL get the farthest colour from the active projects (see visual-design, "Farthest colour for a new item") unless the user picks one in the form. The user SHALL be able to change the colour in the project form. A project without a stored colour (created before colours existed) SHALL show a colour derived from its identity, the same on every device, until it gets one.

#### Scenario: Colours differ
- **WHEN** the user creates three projects in a row without picking colours
- **THEN** they get three different colours

#### Scenario: Change the colour
- **WHEN** the user picks another colour for the project "Garden redesign" in its form and saves
- **THEN** the project shows the new colour everywhere

#### Scenario: Older project
- **WHEN** a project has no stored colour
- **THEN** it shows a colour that is the same on the desktop and in the browser

## REMOVED Requirements

### Requirement: Project colour
**Reason**: Eight colour slots are too few for the number of active projects; replaced by hue colours.
**Migration**: See "Project colour pick" and visual-design "Item colours". Stored slots keep showing as before.
