## ADDED Requirements

### Requirement: Failed sync on the Settings tab
While the last sync failed because of the token, the server or the schema version, the Settings entry of the bottom navigation SHALL show a dot and name the failure to assistive technology. A missing network SHALL show the dot only when the last successful sync is more than a day old or there is none.

#### Scenario: Server error
- **WHEN** the last sync failed with a server error
- **THEN** the Settings entry shows a dot

#### Scenario: Briefly offline
- **WHEN** the last sync failed because there was no connection and the last success was an hour ago
- **THEN** the Settings entry shows no dot
