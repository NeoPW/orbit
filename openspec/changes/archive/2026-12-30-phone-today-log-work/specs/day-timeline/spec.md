## ADDED Requirements

### Requirement: Log work from Today on the phone
While the phone's Today screen shows today, its header SHALL have a "Log work" button, whether or not the day has entries, that opens Log work. The button SHALL NOT be shown on a past day, as Log work cannot log on another day. The day's heading SHALL stay centred.

#### Scenario: Day with entries
- **WHEN** today has a logged entry and the user taps "Log work" in the header of Today
- **THEN** Log work opens

#### Scenario: Past day
- **WHEN** the user shows yesterday on Today
- **THEN** there is no "Log work" button in the header
