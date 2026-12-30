# app-shell Specification

## Purpose

Provides the app's frame on the desktop and in the browser: theming, the destinations Home, Plan, Review and Settings in a sidebar that adapts to the window width, and the addresses of every destination and detail page.

## Requirements

### Requirement: Runs on the desktop and in the browser
The app SHALL start and be fully usable in the Tauri desktop app on Linux and in a desktop browser from the same codebase.

#### Scenario: Start on the desktop
- **WHEN** the desktop app is launched
- **THEN** the app shell is shown with the Home destination selected

#### Scenario: Start in the browser
- **WHEN** the app is opened in Chrome or Firefox
- **THEN** the app shell is shown with the Home destination selected

### Requirement: Top-level destinations
The app SHALL provide exactly four top-level destinations, in this order: Home, Plan, Review, Stats, and Settings apart from them. Selecting a destination SHALL show its screen and mark it as selected. Until a destination's feature change fills it, its screen SHALL show its title and an empty state.

#### Scenario: Switch destination
- **WHEN** the user selects Plan
- **THEN** the Plan screen is shown and Plan is marked as selected

#### Scenario: Home content
- **WHEN** the user selects Home
- **THEN** the Home screen is shown and Home is marked as selected

#### Scenario: Stats
- **WHEN** the user selects Stats
- **THEN** the Stats screen is shown and Stats is marked as selected

#### Scenario: Settings
- **WHEN** the user selects Settings
- **THEN** the Settings screen is shown, Settings is marked as selected and no other destination is

#### Scenario: Placeholder destinations
- **WHEN** the user selects Review before the review feature exists
- **THEN** the Review screen shows its title and an empty state, without placeholder text such as "Coming soon"

### Requirement: Sidebar navigation
The app SHALL show the destinations in a sidebar on the left, with Settings at its foot. At a window width of 960 logical pixels or more the sidebar SHALL show each destination's icon and label; below that only the icons, each with its label as accessible name and tooltip. Resizing SHALL NOT change the selected destination.

#### Scenario: Wide window
- **WHEN** the window is 1280 pixels wide
- **THEN** the sidebar shows Home, Plan, Review and Stats with icons and labels, and Settings at its foot

#### Scenario: Narrow window
- **WHEN** the window is 800 pixels wide
- **THEN** the sidebar shows only the icons, and hovering an icon shows its label

#### Scenario: Resize keeps destination
- **WHEN** Plan is selected and the window is resized across 960 pixels
- **THEN** Plan remains selected and its screen remains visible

#### Scenario: Keyboard
- **WHEN** the user moves through the sidebar with Tab and presses Enter on Review
- **THEN** the Review screen is shown

### Requirement: Addressable destinations
Each destination SHALL have its own URL path (`/home`, `/plan`, `/review`, `/stats`, `/settings`), on the desktop and in the browser. Reloading SHALL stay on the current destination, and the browser's back and forward SHALL move between visited destinations. The root path and unknown paths SHALL show Home under the path `/home`.

#### Scenario: Reload keeps destination
- **WHEN** the user is on Plan and reloads the page
- **THEN** the app opens on Plan

#### Scenario: Back
- **WHEN** the user goes from Home to Plan to Settings and then goes back
- **THEN** Plan is shown and selected

#### Scenario: Unknown path
- **WHEN** the app is opened at `/does-not-exist`
- **THEN** the Home destination is shown and the path is `/home`

#### Scenario: Root path
- **WHEN** the app is opened at `/`
- **THEN** the Home destination is shown and the path is `/home`

#### Scenario: Stats address
- **WHEN** the app is opened at `/stats`
- **THEN** the Stats destination is shown and selected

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

### Requirement: Dark theme
The app SHALL use its dark theme built from the Orbit palette with Inter and Space Grotesk (see visual-design), whatever the system brightness setting.

#### Scenario: System in dark mode
- **WHEN** the operating system or browser is set to dark mode
- **THEN** the app uses its dark theme

#### Scenario: System in light mode
- **WHEN** the operating system or browser is set to light mode
- **THEN** the app still uses its dark theme

### Requirement: Database cannot be opened
When the local database cannot be opened at start, the app SHALL show a full-window message saying so, with the reason, instead of the navigation and screens.

#### Scenario: Failed start
- **WHEN** opening the database fails with an error
- **THEN** the window shows that the database could not be opened and the error's message, and no destination is shown

### Requirement: Detail page addresses
Every goal, project and task SHALL have its own page at `/goals/<id>`, `/projects/<id>` and `/tasks/<id>`. The guided review, a past review and last week's summary SHALL have the paths `/review/flow`, `/review/history/<id>` and `/review/last-week`. While a detail page is shown, the sidebar SHALL mark the destination it belongs to: Plan for goals, projects and tasks, Review for the review pages.

#### Scenario: Reload a project page
- **WHEN** the page of the project "Thesis" is open and the user reloads
- **THEN** the page of "Thesis" is shown again

#### Scenario: Sidebar on a task page
- **WHEN** the user opens a task page from Home
- **THEN** the sidebar marks Plan as selected

#### Scenario: Back to the list
- **WHEN** the user opens a goal page from Plan and goes back
- **THEN** Plan is shown

### Requirement: Item not found
A detail page whose goal, project, task or review does not exist or was deleted SHALL say that the item was not found and offer a way to its destination, instead of showing an empty page.

#### Scenario: Deleted task
- **WHEN** the address of a deleted task is opened
- **THEN** the page says "Task not found" and offers to go to Plan
