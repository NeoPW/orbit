## MODIFIED Requirements

### Requirement: Date display format
Every calendar date shown in the app SHALL be displayed independent of the device or browser locale. At 640 px and wider it SHALL be `dd-mm-yyyy` with leading zeros, date ranges `dd-mm-yyyy – dd-mm-yyyy`, and date fields SHALL show the selected date in the same format. On the phone (below 640 px) a date SHALL read "Today", "Tomorrow" or "Yesterday", otherwise day and short month ("7 Nov"), with the year when it differs from the current one ("7 Nov 2025"); the two ends of a date range, and a date beside a text that already names the day, SHALL use day and month without the relative words. Where other requirements give a date as `dd-mm-yyyy`, that is the form at 640 px and wider; the phone follows this requirement. A label read by assistive technology MAY keep the full date. This affects display only, not how dates are stored.

#### Scenario: Single date
- **WHEN** a project has deadline 2026-12-31 and the window is 640 px or wider
- **THEN** it is shown as `31-12-2026`

#### Scenario: Leading zeros
- **WHEN** a date is 5 March 2026 and the window is 640 px or wider
- **THEN** it is shown as `05-03-2026`

#### Scenario: Date range
- **WHEN** a goal runs from 2026-10-01 to 2026-12-31 and the window is 640 px or wider
- **THEN** its date range is shown as `01-10-2026 – 31-12-2026`

#### Scenario: Locale independent
- **WHEN** the device or browser locale is US English and the window is 640 px or wider
- **THEN** dates are still shown as `dd-mm-yyyy`

#### Scenario: Selected date in a form
- **WHEN** the user picks 15 November 2026 as a deadline in a form, in a window 640 px or wider
- **THEN** the date field shows `15-11-2026`

#### Scenario: Near date on the phone
- **WHEN** today is 2026-12-31 and the phone shows 2027-01-01
- **THEN** it reads "Tomorrow"

#### Scenario: Other date on the phone
- **WHEN** today is 2026-12-31 and the phone shows 2026-11-07 and 2025-11-07
- **THEN** they read "7 Nov" and "7 Nov 2025"
