## MODIFIED Requirements

### Requirement: Open project detail
Tapping a project on Home, in Plan's List (see roadmap, "Inspector", for the Roadmap) or on a goal page SHALL open its project detail. The detail SHALL have its own URL so a browser reload reopens it.

#### Scenario: From Plan's List
- **WHEN** the user taps a project under a goal in Plan's List
- **THEN** that project's detail opens

#### Scenario: Reload in browser
- **WHEN** a project detail is open in the browser and the page is reloaded
- **THEN** the same project detail is shown
