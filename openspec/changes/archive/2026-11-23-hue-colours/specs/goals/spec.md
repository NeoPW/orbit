## ADDED Requirements

### Requirement: Goal colour
A goal SHALL have a colour (see visual-design, "Item colours"). A new goal SHALL get the farthest colour from the active goals (see visual-design, "Farthest colour for a new item") unless the user picks one in the form. The goal form SHALL NOT offer "Auto". A goal without a stored colour SHALL show the palette colour of its position in the goal order until it gets one. The goal's colour SHALL mark the goal in Plan and on its page and colour the progress bars of the goal and its measures.

#### Scenario: Pick a colour
- **WHEN** the user picks hue 30 at the regular level for "Get fit" and saves
- **THEN** "Get fit" is marked in that colour in Plan and its progress bars use it

#### Scenario: New goal
- **WHEN** the user creates the goal "Learn Spanish" without picking a colour
- **THEN** it gets the farthest colour from the active goals

#### Scenario: Goal without a colour
- **WHEN** a goal has no stored colour and is second in the goal order
- **THEN** it shows the second palette colour

#### Scenario: Older goal colour
- **WHEN** a goal has the stored colour `#FB7185`
- **THEN** it is shown in that colour in every theme

## REMOVED Requirements

### Requirement: Goal color swatches
**Reason**: Replaced by hue colours; "Auto" changed a goal's colour whenever the goal order changed.
**Migration**: See "Goal colour". Stored slots and older colours keep showing as before; goals without a colour keep their position colour until they get one.
