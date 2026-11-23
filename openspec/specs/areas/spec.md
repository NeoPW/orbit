# areas Specification

## Purpose

Lets the user maintain the list of life areas (such as Job, Personal, Sport, Uni) that projects are grouped by and that the backlog can be filtered by.

## Requirements

### Requirement: Area list
The Plan screen SHALL have an Areas section that lists all areas in their sort order, each with its name and color. Clicking an area SHALL open its edit form in a sheet; the section SHALL offer "New area".

#### Scenario: Open areas
- **WHEN** the user opens Plan
- **THEN** the Areas section lists all non-deleted areas in sort order with their color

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

### Requirement: Edit area
The user SHALL be able to change an area's name and color, with the same validation as on creation. Changes SHALL be visible everywhere the area is shown.

#### Scenario: Rename area
- **WHEN** the user renames "Uni" to "University"
- **THEN** projects in that area show "University"

### Requirement: Delete area
The user SHALL be able to delete an area after confirming. Projects in a deleted area SHALL keep existing without an area.

#### Scenario: Confirm delete
- **WHEN** the user deletes the area "Sport" and confirms
- **THEN** "Sport" is removed from the list and its projects show no area

#### Scenario: Cancel delete
- **WHEN** the user starts deleting an area and cancels the confirmation
- **THEN** the area is unchanged
