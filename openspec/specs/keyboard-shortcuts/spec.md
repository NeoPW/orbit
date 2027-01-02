# keyboard-shortcuts Specification

## Purpose
Makes the desktop and browser app usable from the keyboard: single-key shortcuts for the common actions and screens, keys for Home's To do list and for focus mode, and an overlay that lists them.

## Requirements

### Requirement: Global shortcuts
On the desktop and in the browser the app SHALL react to these keys on every screen: `T` opens New task, `L` opens Log work (both as sheets over the current screen), `F` opens the dock's focus launcher with the cursor in its field (see dock, "Start focus from the dock"; also while a session is paused), on Home puts the cursor in Home's focus field instead, and opens focus mode while a session runs, `Shift+H` Home, `Shift+P` Plan, `Shift+R` Review, `Shift+S` Stats, `Ctrl+,` Settings, `?` the shortcut overlay and `Ctrl+K` the command palette.

#### Scenario: New task from Plan
- **WHEN** the user presses `T` on the Plan screen
- **THEN** the New task sheet opens over Plan and saving it leaves Plan shown

#### Scenario: Log work
- **WHEN** the user presses `L` on a project page
- **THEN** the Log work sheet opens

#### Scenario: Focus field
- **WHEN** no session exists and the user presses `F` on the Review screen
- **THEN** the launcher opens over Review with the cursor in "What are you working on?"

#### Scenario: Focus field on Home
- **WHEN** no session exists and the user presses `F` on Home
- **THEN** the cursor is in Home's "What are you working on?" and no launcher opens

#### Scenario: Focus mode with a session
- **WHEN** a session runs and the user presses `F`
- **THEN** focus mode opens

#### Scenario: Focus field while paused
- **WHEN** a session is paused and the user presses `F` on Plan
- **THEN** the launcher opens over Plan with the cursor in "What are you working on?"

#### Scenario: Switch screens
- **WHEN** the user presses `Shift+P`, then `Shift+R`, then `Shift+H`
- **THEN** Plan, then Review, then Home is shown

#### Scenario: Stats
- **WHEN** the user presses `Shift+S` on Home
- **THEN** Stats is shown

#### Scenario: Settings
- **WHEN** the user presses `Ctrl+,` on Home
- **THEN** Settings is shown

### Requirement: Shortcuts only when not typing
Single-key and `Shift` shortcuts SHALL NOT act while the cursor is in a text field, text area or dropdown, while a dialog, sheet, menu or the palette is open, or when `Ctrl`, `Alt` or `Meta` is held (except `Ctrl+K` and `Ctrl+,`). The key SHALL then do what it does there normally. `Ctrl+K` and `Ctrl+,` SHALL also work from a text field, but not while a dialog or sheet is open.

#### Scenario: Typing a T
- **WHEN** the cursor is in the focus field and the user types "t"
- **THEN** the letter is typed and no sheet opens

#### Scenario: Sheet open
- **WHEN** the New task sheet is open and the user presses `Shift+P` outside its fields
- **THEN** the screen does not change

#### Scenario: Browser shortcut kept
- **WHEN** the user presses `Ctrl+T` in the browser
- **THEN** Orbit does nothing

#### Scenario: Palette from a field
- **WHEN** the cursor is in the focus field and the user presses `Ctrl+K`
- **THEN** the command palette opens

#### Scenario: Settings over a sheet
- **WHEN** the New task sheet is open and the user presses `Ctrl+,`
- **THEN** the screen does not change

### Requirement: Leave a field with Esc
`Esc` in a text field, text area or dropdown that is not inside a dialog or sheet SHALL take the cursor out of the field, so that the shortcuts work again. A field that uses `Esc` itself (closing its suggestions) SHALL do that first; in a dialog or sheet `Esc` SHALL close it as before.

#### Scenario: Leave the focus field
- **WHEN** the cursor is in the focus field without suggestions shown and the user presses `Esc` and then `Shift+P`
- **THEN** the field loses the cursor and Plan is shown

#### Scenario: Suggestions first
- **WHEN** suggestions are shown under the focus field and the user presses `Esc` twice
- **THEN** the first `Esc` closes the suggestions and the second takes the cursor out of the field

#### Scenario: In a sheet
- **WHEN** the cursor is in the title of the New task sheet and the user presses `Esc`
- **THEN** the sheet closes

### Requirement: Esc releases keyboard focus
On Home, `Esc` SHALL clear the highlight of a To do task or habit. On every screen, `Esc` SHALL take the keyboard focus (the focus ring shown after `Tab`) off a button, link or other control that is not inside a dialog, sheet or menu, and do nothing else with that key press. Focus a control got from a mouse click SHALL NOT count. While no highlight and no keyboard focus exist, `Esc` SHALL keep its other meanings (go back, leave focus mode).

#### Scenario: Clear the highlight
- **WHEN** the user presses `2` on Home and then `Esc`
- **THEN** no task is highlighted and pressing `Space` starts nothing

#### Scenario: Leave a tabbed button
- **WHEN** the user presses `Tab` until a button on Plan shows the focus ring and then presses `Esc`
- **THEN** no element shows the focus ring and `Shift+H` opens Home

#### Scenario: Focus mode keeps Esc after a click
- **WHEN** the user clicks Pause in focus mode and then presses `Esc`
- **THEN** focus mode is left

#### Scenario: Keyboard focus in focus mode
- **WHEN** a button in focus mode has keyboard focus and the user presses `Esc` twice
- **THEN** the first `Esc` takes the focus off the button and the second leaves focus mode

### Requirement: Shortcut overlay
`?` SHALL open an overlay that lists every shortcut with its key, grouped as Global, Home, Plan and Focus mode. `Esc` or `?` SHALL close it.

#### Scenario: Open and close
- **WHEN** the user presses `?` and then `Esc`
- **THEN** the overlay with all shortcuts was shown and is closed again

### Requirement: Shortcut hints
Buttons and navigation entries that have a shortcut SHALL show it in their tooltip, for example "New task (T)" and "Plan (Shift+P)".

#### Scenario: Tooltip
- **WHEN** the user hovers "New task" on Home
- **THEN** the tooltip reads "New task (T)"

### Requirement: To do list keys
On Home, `J` or the down arrow SHALL highlight the next To do task and `K` or the up arrow the previous one, wrapping from the last task to the first and from the first to the last (the first task when none or a habit is highlighted). The left and right arrows SHALL highlight the previous and next habit due today (the first one when none is highlighted). `1`–`9` SHALL highlight the 1st–9th To do task and `Shift+1`–`Shift+9` the 1st–9th habit, by the digit key whatever character the keyboard layout gives; a number without a task or habit does nothing. For a highlighted task, `Space` SHALL start a focus session, `X` SHALL complete it (as its checkbox does, with Undo) and `Enter` SHALL open it in the task popup (see tasks, "Task popup"); for a highlighted habit, `Space` SHALL start a focus session and `X` or `Enter` SHALL check or uncheck it. The highlight SHALL be visible, scroll into view and clear when the mouse clicks elsewhere.

#### Scenario: Move and start
- **WHEN** the To do list is "Email supervisor", "Rerun benchmarks" and the user presses `J`, `J` and `Space`
- **THEN** a focus session for "Rerun benchmarks" starts and focus mode opens

#### Scenario: Complete highlighted
- **WHEN** "Email supervisor" is highlighted and the user presses `X`
- **THEN** "Email supervisor" is completed and "Task completed" with Undo is shown

#### Scenario: Open highlighted
- **WHEN** "Rerun benchmarks" is highlighted and the user presses `Enter`
- **THEN** its task popup opens over Home

#### Scenario: Highlight by number
- **WHEN** the To do list has three tasks and the user presses `3`
- **THEN** the third task is highlighted and no session starts

#### Scenario: Number beyond the list
- **WHEN** the To do list has two tasks and the user presses `5`
- **THEN** nothing happens

#### Scenario: Up from the first task
- **WHEN** the To do list has four tasks, the first is highlighted and the user presses the up arrow
- **THEN** the fourth task is highlighted

#### Scenario: Habit by number
- **WHEN** the habits due today are "Stretch", "Run 5 km" and the user presses `Shift+2`
- **THEN** "Run 5 km" is highlighted

#### Scenario: Habits with the side arrows
- **WHEN** the habits due today are "Stretch", "Run 5 km" and the user presses the right arrow twice and `X`
- **THEN** "Run 5 km" is highlighted and checked for today

#### Scenario: Focus on a habit
- **WHEN** "Stretch" is highlighted and the user presses `Space`
- **THEN** a focus session for "Stretch" starts

### Requirement: Focus mode keys
In focus mode `Space` SHALL pause a running session and resume a paused one, `Enter` SHALL open the complete dialog (where `Enter` completes), `E` SHALL end the session (see work-timer, "End a session"), `Esc` SHALL leave focus mode, `Delete` SHALL discard (with the confirmation while running), `L` SHALL open the time limit menu, and `+` and `−` SHALL raise or lower the time limit by 5 minutes. `−` SHALL remove a limit of 5 minutes or less; `+` without a limit SHALL set 5 minutes above the worked time, rounded up to whole 5 minutes.

#### Scenario: Pause and resume with Space
- **WHEN** a session runs in focus mode and the user presses `Space` twice
- **THEN** the session was paused, its stretch logged, and runs again

#### Scenario: Complete with Enter
- **WHEN** the user presses `Enter` in focus mode, types "Drafted chapter 2" and presses `Enter`
- **THEN** the session is completed with that note

#### Scenario: Raise the limit
- **WHEN** the session's limit is 30 minutes and the user presses `+`
- **THEN** the limit is 35 minutes

#### Scenario: Lower to no limit
- **WHEN** the session's limit is 5 minutes and the user presses `−`
- **THEN** the session has no limit

#### Scenario: Plus without a limit
- **WHEN** a session without a limit has 12 minutes worked and the user presses `+`
- **THEN** the limit is 20 minutes

#### Scenario: Discard with Delete
- **WHEN** a running session is in focus mode and the user presses `Delete` and confirms
- **THEN** the running stretch is discarded and focus mode closes

#### Scenario: End with E
- **WHEN** a session for the task "Book venue" runs in focus mode and the user presses `E`
- **THEN** its stretch is logged, "Book venue" stays open and focus mode closes

### Requirement: Esc goes back on detail pages
On a project, goal or task page, `Esc` SHALL go back to the screen the page was opened from. When the page was opened directly by its address, `Esc` SHALL open the screen it belongs to (Plan). `Esc` SHALL NOT go back while a field has the focus (it leaves the field first, see "Leave a field with Esc"), while a control has keyboard focus (it releases it first, see "Esc releases keyboard focus") or while a popup, sheet or dialog is open (it closes that).

#### Scenario: Back to Home
- **WHEN** the user opened the project "Portfolio site" from Home and presses `Esc`
- **THEN** Home is shown again

#### Scenario: Popup first
- **WHEN** the task popup is open over a project page and the user presses `Esc` twice
- **THEN** the first `Esc` closes the popup and the second goes back from the project page

#### Scenario: Opened by address
- **WHEN** the user opened `/projects/<id>` directly and presses `Esc`
- **THEN** Plan is shown

#### Scenario: Keyboard focus first
- **WHEN** a button on a project page has keyboard focus and the user presses `Esc` twice
- **THEN** the first `Esc` takes the focus off the button and the second goes back

### Requirement: Session keys on Home
On Home, while a session exists, `P` SHALL pause it when it runs, `R` SHALL resume it when it is paused, `C` SHALL open its Complete dialog (see work-timer, "Complete a session") and `E` SHALL end it (see work-timer, "End a session"), both whether it runs or is paused. Without a session, `P`, `R`, `C` and `E` SHALL do nothing; `P` SHALL do nothing while the session is paused and `R` while it runs. Like the other shortcuts they SHALL NOT fire while typing in a field or while a dialog is open, and SHALL be listed in the shortcut overlay.

#### Scenario: Pause with P
- **WHEN** a session for "Thesis" runs and the user presses `P` on Home
- **THEN** the session is paused and the field to start something else is shown

#### Scenario: Resume with R
- **WHEN** a session for "Thesis" is paused and the user presses `R` on Home
- **THEN** the session runs again

#### Scenario: Complete with C
- **WHEN** a session for "Thesis" is paused and the user presses `C` on Home
- **THEN** the Complete dialog for "Thesis" opens

#### Scenario: No session
- **WHEN** no session exists and the user presses `P`, `R`, `C` or `E` on Home
- **THEN** nothing happens

#### Scenario: End with E
- **WHEN** a session for "Thesis" is paused and the user presses `E` on Home
- **THEN** no session exists and the focus panel shows only the text field and Start

### Requirement: Show more key on Home
On Home, `A` SHALL expand the section of more tasks below To do when it is collapsed and collapse it when it is expanded (see home, "More tasks below To do"). While the section is hidden because there are no more tasks, `A` SHALL do nothing. Like the other shortcuts it SHALL NOT fire while typing in a field or while a dialog is open, SHALL be listed in the shortcut overlay under Home, and the toggle's tooltip SHALL show it, for example "Show 3 more (A)". It SHALL reach the Home screen like the other To do list keys.

#### Scenario: Expand and collapse with A
- **WHEN** two more tasks are listed below To do and the user presses `A`, then `A` again
- **THEN** the two tasks were hidden and are listed again

#### Scenario: Nothing to show
- **WHEN** every open task of the active projects is a next step and the user presses `A`
- **THEN** nothing happens

#### Scenario: Not while typing
- **WHEN** the focus field has keyboard focus and the user types "a"
- **THEN** the section does not expand

### Requirement: Daily note key
On the desktop and in the browser, `N` SHALL go to Home and put the cursor at the end of "Today's note" in its editing form (see daily-notes, "Formatted note"), on every screen. Like the other shortcuts it SHALL NOT fire while typing in a field or while a dialog, sheet or menu is open, and SHALL be listed in the shortcut overlay under Global.

#### Scenario: From Plan
- **WHEN** today's note is "Call the bank" and the user presses `N` on the Plan screen
- **THEN** Home is shown and the cursor is at the end of "Call the bank" in the note's text field

#### Scenario: Not while typing
- **WHEN** the focus field has keyboard focus and the user types "n"
- **THEN** the note does not get the cursor

### Requirement: Save a form with Shift+Enter
In every form (each sheet, each dialog with fields, such as completing a session, the next-step prompt and a custom time limit, and the forms on screens, such as the sync connection and a workout set), Shift+Enter SHALL save or confirm the form like its main button, from any of its fields. In a text area, Enter alone SHALL still add a new line. While the main button is disabled, Shift+Enter SHALL do nothing. Text typed in a date or time field SHALL be read before saving.

#### Scenario: Save from the notes
- **WHEN** the cursor is in the notes of the New task sheet with the title "Tax return" and the user presses Shift+Enter
- **THEN** the task "Tax return" is created with those notes and the sheet closes

#### Scenario: Enter in notes
- **WHEN** the cursor is in the notes of the New task sheet and the user presses Enter
- **THEN** a new line is added and the sheet stays open

#### Scenario: Complete a session
- **WHEN** the complete dialog of a session is open with "Drafted chapter 2" typed and the user presses Shift+Enter
- **THEN** the session is completed with that note

#### Scenario: Save disabled
- **WHEN** the due date of the New task sheet holds text that is not a date and the user presses Shift+Enter
- **THEN** nothing is saved and the sheet stays open

#### Scenario: Typed date read first
- **WHEN** the user types "Tax return" as title, then "27-11-2026" in the due date and presses Shift+Enter while still in the due date
- **THEN** the task is created due 27-11-2026

#### Scenario: In the overlay
- **WHEN** the shortcut overlay is open
- **THEN** it lists Shift+Enter as "Save a form" under Global

### Requirement: Roadmap keys
On Plan's Roadmap `+` and `−` SHALL zoom in and out and `0` SHALL show today. `↓` SHALL move the focus into the calendar; there `↑` and `↓` SHALL move between rows, `←` and `→` between a row's label and its marks, `Home` and `End` to the first and last row, and `Enter` SHALL open the focused goal's or project's page. While the inspector is open it SHALL follow the focused row, and `Esc` SHALL close it. The keys SHALL be listed in the shortcut overlay and SHALL NOT fire while typing or while a dialog is open.

#### Scenario: Zoom
- **WHEN** the Roadmap shows Quarter and the user presses `+`
- **THEN** it shows Month

#### Scenario: Open with the keyboard
- **WHEN** the row of "Get fit" has the focus and the user presses `Enter`
- **THEN** the goal page of "Get fit" opens

#### Scenario: Inspector follows
- **WHEN** the inspector shows "Get fit" and the user presses `↓` to the row of its project "Marathon"
- **THEN** the inspector shows "Marathon"

#### Scenario: Not in the list
- **WHEN** Plan shows List and the user presses `+`
- **THEN** nothing happens
