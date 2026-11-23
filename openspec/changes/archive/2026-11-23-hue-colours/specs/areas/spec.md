## MODIFIED Requirements

### Requirement: Create area
The user SHALL be able to create an area with a name and a colour (see visual-design, "Item colours"); the farthest colour from the other areas SHALL be pre-selected (see visual-design, "Farthest colour for a new item"). The name is required, is trimmed, and SHALL be unique among areas (case-insensitive). New areas are added at the end of the list.

#### Scenario: Create valid area
- **WHEN** the user creates an area named "Family" with a color
- **THEN** "Family" appears at the end of the area list with that color

#### Scenario: Empty name
- **WHEN** the user tries to save an area with an empty or whitespace-only name
- **THEN** the area is not saved and the name field shows an error

#### Scenario: Duplicate name
- **WHEN** the user tries to save an area named "sport" while an area "Sport" exists
- **THEN** the area is not saved and the name field shows that the name is already used

#### Scenario: Colour far from the other areas
- **WHEN** the areas "Job" and "Sport" exist and the user opens "New area"
- **THEN** the farthest colour from the colours of "Job" and "Sport" is pre-selected
