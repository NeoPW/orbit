# mobile-layout Specification

## Purpose

Defines how Orbit looks and behaves on a phone: one column with a bottom navigation, touch-sized controls and the screens that exist on the phone (Home, Today, Settings), plus quick add of a task. It applies to the Android app and to any window narrower than 640 pixels.

## Requirements

### Requirement: Phone layout
Below 640 pixels window width the app SHALL show a single column with a bottom navigation of four entries, Home, Today, Workouts and Settings, the current one marked, instead of the dock. Content SHALL stay clear of the system bars and display cutouts (safe areas), and the page SHALL NOT scroll horizontally. At 640 pixels and wider the desktop layout SHALL be used unchanged.

#### Scenario: Narrow window
- **WHEN** the app is shown in a 390 pixel wide window
- **THEN** the bottom navigation with Home, Today, Workouts and Settings is shown and the dock is not

#### Scenario: Wide window
- **WHEN** the app is shown in a 1280 pixel wide window
- **THEN** the dock is shown and the bottom navigation is not

#### Scenario: Switch screen
- **WHEN** the user taps "Today" in the bottom navigation
- **THEN** the Today screen opens and "Today" is marked as current

#### Scenario: Focus mode without navigation
- **WHEN** a focus session is open in focus mode on the phone
- **THEN** the bottom navigation is not shown

### Requirement: Touch targets
On the phone, buttons, checkboxes, list rows and the start button of a task SHALL be at least 44 pixels high, and controls that appear only on hover on the desktop SHALL be always visible.

#### Scenario: Start button
- **WHEN** To do is shown on the phone
- **THEN** the start button of each task is visible without hovering and is at least 44 pixels high and wide

### Requirement: Home on the phone
Home on the phone SHALL be one column with, from top to bottom, the date, the focus panel, "Today's note", "Habits due today", "To do" and "Done today", with the quick-add button floating at the bottom right above the bottom navigation. The last row SHALL be able to scroll clear of the button, and the button SHALL stay in place while Home scrolls. The Today timeline and the active projects SHALL NOT be on Home on the phone (the timeline has its own screen).

#### Scenario: Home order
- **WHEN** Home is shown on the phone
- **THEN** the focus panel is above "Today's note", which is above "Habits due today", which is above "To do", and the active projects are not shown

#### Scenario: Complete a task
- **WHEN** the user taps the checkbox of a task in To do
- **THEN** the task is completed and appears in "Done today", as on the desktop

#### Scenario: Add from a scrolled Home
- **WHEN** the user scrolls Home down on the phone
- **THEN** the quick-add button stays at the bottom right above the bottom navigation

### Requirement: Quick add task
The phone SHALL offer a quick-add button on Home that opens a small bottom sheet above the on-screen keyboard: a title field, focused at once, a row of chips "Today", "Tomorrow", "Date" (a calendar) and "Project" (the active projects and goals with their colours), a round "Add task" button that is disabled while the title is empty, and "More". A selected chip SHALL be filled and show its choice; tapping a selected "Today" or "Tomorrow" again SHALL clear the date. The keyboard's Enter key and "Add task" SHALL save the task, close the sheet and show the message "Task added"; saving a task with only a title SHALL be possible. "More" SHALL open the full new task form with the entered title, date and assignment. Closing with a typed title SHALL first ask "Discard changes?". The project suggestions after `#` in the title (see tasks, "Project suggestions in the new task title") SHALL be shown in the sheet above the keyboard, be picked with a tap and set the project chip.

#### Scenario: Add by title
- **WHEN** the user taps the quick-add button, types "Call the bank" and presses Enter
- **THEN** the standalone task "Call the bank" is created, appears in To do and "Task added" is shown

#### Scenario: Project by tap
- **WHEN** the user types "Update CV # port" in the quick-add title, taps the suggestion "Portfolio site" and presses Enter
- **THEN** the task "Update CV" is created in "Portfolio site"

#### Scenario: Due tomorrow
- **WHEN** the user types a title, taps "Tomorrow" and taps "Add task"
- **THEN** the task is created with tomorrow's date as its due date

#### Scenario: Open the full form
- **WHEN** the user types a title, taps "Today" and then "More"
- **THEN** the new task form opens with that title and today as the due date

#### Scenario: Close with a title
- **WHEN** the user typed a title and presses Back
- **THEN** "Discard changes?" is asked

### Requirement: Screens on the phone
The phone SHALL offer Home, Today (see day-timeline), Workouts (see workouts), Settings with the sync panel, the task screen (opened from a task), the project screen (opened from a task or a project reminder) and focus mode. Plan, the weekly review, Stats and the goal page SHALL NOT be reachable from the phone's navigation.

#### Scenario: No Plan on the phone
- **WHEN** the bottom navigation is shown
- **THEN** it has no entry for Plan, Review or Stats

#### Scenario: Open Workouts
- **WHEN** the user taps "Workouts" in the bottom navigation
- **THEN** the Workouts screen opens and "Workouts" is marked as current

#### Scenario: Connect to the server
- **WHEN** the user opens Settings on the phone, enters the server address and the device token and connects
- **THEN** the sync starts and the phone shows the same tasks as the desktop after it finishes

### Requirement: Haptic feedback
The Android app SHALL answer completing a task and checking a habit on Home with one very short vibration. A missing or failing vibrator SHALL be ignored, and other platforms SHALL NOT vibrate for them.

#### Scenario: Complete a task
- **WHEN** the user completes a task on the Android app
- **THEN** the phone vibrates briefly

#### Scenario: Uncheck a habit
- **WHEN** the user unchecks a habit on Home
- **THEN** the phone does not vibrate

#### Scenario: No vibrator
- **WHEN** vibrating fails
- **THEN** the task is completed and no error is shown

### Requirement: Docked rest bar
On the phone, the rest timer's bar SHALL sit directly above the bottom navigation, in the exercise list and in the focus view, whether the content is shorter or longer than the screen, without covering the end of the content.

#### Scenario: Short content
- **WHEN** a rest runs and the session's content is shorter than the screen
- **THEN** the bar is directly above the bottom navigation

#### Scenario: Long content
- **WHEN** a rest runs and the user scrolls to the end of a long session
- **THEN** the last content is visible above the bar

### Requirement: Back on the phone
In the Android app, the system's Back button and gesture SHALL first close the topmost open sheet, menu, dialog or picker. With nothing open it SHALL go up one screen: from the focus view of an exercise to the session's exercise list, and from another detail screen to the screen it was opened from, or to its parent when it was opened directly. From Today, Workouts and Settings it SHALL go to Home, without going through the tabs visited before. From Home it SHALL put the app in the background without ending it.

#### Scenario: Close what is open
- **WHEN** a form is open over Home and the user presses Back
- **THEN** the form closes and Home stays shown

#### Scenario: Leave the focus view
- **WHEN** the user presses Back on the focus view of an exercise, also after moving to another exercise there
- **THEN** the session's exercise list is shown

#### Scenario: Tabs are not retraced
- **WHEN** the user switches from Home to Today, Workouts and Settings and presses Back
- **THEN** Home is shown, and another Back puts the app in the background

#### Scenario: Return to the running app
- **WHEN** the user presses Back on Home and opens Orbit again
- **THEN** the app is shown as it was left, without starting anew

### Requirement: Back after a workout
On the summary of a workout that was just finished, Back SHALL go to Workouts, not to the finished session's screen. A summary opened from the exercise history or from Workouts SHALL return there, also after its session was edited and left with Back.

#### Scenario: After finishing
- **WHEN** the user finishes a workout and presses Back on the summary
- **THEN** Workouts is shown

#### Scenario: Back from editing
- **WHEN** the user opens a summary from the recent sessions, taps "Edit" and presses Back
- **THEN** the summary is shown, and another Back shows Workouts

### Requirement: Screen changes on the phone
On the phone, a detail screen SHALL slide in when opened and slide back when left, and switching tabs SHALL fade briefly. The previous screen SHALL stay visible until the new one shows its data at its scroll position (at most 400 ms), so that no empty or half-loaded screen flashes in between. With reduced motion the screen SHALL change without animation. A detail screen SHALL open at the top. Going back to a screen, and returning to a tab, SHALL restore its scroll position.

#### Scenario: Return to a scrolled tab
- **WHEN** the user scrolls down on Home, opens Settings and returns to Home
- **THEN** Home is scrolled to where it was

#### Scenario: Back to a scrolled screen
- **WHEN** the user scrolls down on Workouts, opens an exercise's history and presses Back
- **THEN** the history opened at the top and Workouts is scrolled to where it was

#### Scenario: Reduced motion
- **WHEN** the system asks for reduced motion and the user opens a detail screen
- **THEN** it appears without sliding

### Requirement: Top bar of detail screens
The exercise history SHALL have a top bar with a "Back" button, its title and its actions, which stays at the top while the screen scrolls.

#### Scenario: Back from the top bar
- **WHEN** the user taps "Back" on an exercise's history opened from Workouts
- **THEN** Workouts is shown

### Requirement: Bottom sheets on the phone
On the phone a form SHALL open as a bottom sheet with rounded top corners, a grab handle, a header with its title and a close button, a scrolling body and a footer with a full-width Save (and Delete beside it when editing). The sheet SHALL be as high as its content, at most 92 % of the visible height. It SHALL close by the close button, a tap on the scrim, Back, or dragging the handle or header down by more than a quarter of its height or with a quick flick; a shorter drag SHALL spring back. With reduced motion it SHALL NOT slide.

#### Scenario: Short form
- **WHEN** the user opens a form with one field on the phone
- **THEN** the sheet covers only the lower part of the screen

#### Scenario: Drag to close
- **WHEN** the user drags an unchanged sheet's header down by half its height and lets go
- **THEN** the sheet closes

#### Scenario: Short drag
- **WHEN** the user drags the header down a little, slowly, and lets go
- **THEN** the sheet returns to its place

### Requirement: Sheets above the keyboard
While the on-screen keyboard is open, sheets and dialogs with a text field SHALL stay above it, so that Save is visible. In a form that Enter saves, the keyboard's Enter key SHALL be labelled as done (or go where it starts something).

#### Scenario: Save with the keyboard open
- **WHEN** the user types in the title field of the new task sheet
- **THEN** the Save button is visible above the keyboard

### Requirement: Discarding changes on the phone
When the user changed a field of a form on the phone, every way of closing it without saving SHALL first ask "Discard changes?"; "Discard" closes the form, cancelling returns to it. A form without changes, and sheets that only pick or type one value, SHALL close without asking.

#### Scenario: Changed form
- **WHEN** the user types a title in the new task sheet and presses Back
- **THEN** "Discard changes?" is asked and the sheet stays until "Discard" is chosen

#### Scenario: Unchanged form
- **WHEN** the user opens a task form and taps the scrim
- **THEN** the sheet closes without a question

### Requirement: Menus and pickers on the phone
On the phone menus, dropdowns and the calendar SHALL open as bottom sheets with rows at least 48 pixels high (calendar days at least 44 pixels), the current choice marked, and close by a choice, a tap on the scrim, dragging down or Back. Confirmations and the other dialogs SHALL close with Back as if cancelled, and a confirmation's actions SHALL be at least 48 pixels high.

#### Scenario: Back closes a menu first
- **WHEN** the menu of a workout session is open and the user presses Back
- **THEN** the menu closes and the session stays open

#### Scenario: Dropdown in a form
- **WHEN** the user opens "Assigned to" in the task sheet and taps a project
- **THEN** the list closes, the project is chosen and the task sheet stays open

### Requirement: Compact focus panel on the phone
On the phone Home's idle focus panel SHALL have no "Focus" heading and SHALL show the field, with "What are you working on?" as its placeholder and accessible name, and Start as an icon button on one line; the keyboard's Enter key SHALL be labelled "go". The buttons of a session, running or paused, SHALL share one row, with End and "Focus mode" as icon buttons.

#### Scenario: Idle panel
- **WHEN** Home is shown on the phone without a session
- **THEN** the field and Start are on one line and no "Focus" heading is shown

#### Scenario: Running session
- **WHEN** a session is running on the phone
- **THEN** Pause, Complete, End and "Focus mode" are in one row inside the panel, also at a width of 360 px

### Requirement: Today's note on the phone
On the phone an empty "Today's note" that is not being edited SHALL be a single row reading "Today's note" and "Add a note"; tapping it SHALL open the text field in place with the cursor in it. A note with text SHALL be shown formatted at its natural height.

#### Scenario: Tap the empty note
- **WHEN** today has no note and the user taps the "Today's note" row
- **THEN** the text field opens with the cursor in it and the on-screen keyboard is shown

#### Scenario: Leave it empty
- **WHEN** the user leaves the text field without typing
- **THEN** the note is one row again

### Requirement: Habit rows on the phone
On the phone the habits due today SHALL be full-width rows at least 48 pixels high, each with its check, its title and project or goal, and a start-focus button at the right edge. A tap anywhere on the row except the start button SHALL check or uncheck the habit; a checked habit SHALL have a filled check and a struck-through, muted title. Ticking SHALL NOT light up the row.

#### Scenario: Check by the row
- **WHEN** the user taps the title of an unchecked habit on the phone
- **THEN** the habit is checked and its title is struck through

#### Scenario: Start from the row
- **WHEN** the user taps a habit's start button
- **THEN** a focus session on the habit starts and the habit stays unchecked

### Requirement: Task rows on the phone
On the phone a row of To do SHALL have no drag handle: it SHALL start with the checkbox, whose 44 pixel touch area SHALL NOT add a wide gap before the title, followed by the title on one line, shortened with an ellipsis, and below it the project or goal and the deadline on one line. When the line is too narrow, the project or goal name SHALL be shortened and the deadline SHALL stay whole. The rows of "Done today" SHALL line up with them.

#### Scenario: Long project name
- **WHEN** an overdue task of a project with a long name is shown in To do on a 390 pixel wide screen
- **THEN** its details are one line with the shortened project name and "Overdue"

### Requirement: Long press to move a task
On the phone, holding a finger on a row that can be reordered for 400 ms without moving more than 8 pixels SHALL pick it up, with a short vibration and the row visibly lifted; dragging then SHALL move it as dragging by the handle does on the desktop, without scrolling the page except near the top and bottom edges. Moving earlier SHALL scroll as usual. Releasing a picked up row SHALL NOT open the task, tick its checkbox, start focus or show a menu.

#### Scenario: Scroll over a row
- **WHEN** the user puts a finger on a row and swipes up at once
- **THEN** the page scrolls and no row is picked up

#### Scenario: Reorder by long press
- **WHEN** To do reads A, B, C and the user holds C and drags it above A
- **THEN** To do reads C, A, B and no task is opened

#### Scenario: Held and released
- **WHEN** the user holds a row until it lifts and releases it without moving
- **THEN** the order is unchanged and the task popup does not open

### Requirement: Swipe a task row
On the phone, swiping a task row right SHALL complete the task as its checkbox does, and swiping it left SHALL open the sheet for its date (see tasks, "Change the date from a sheet"). While the row moves, "Done" with a check or "Date" with a calendar SHALL show behind it. A release past 35% of the row's width, or a quick flick, SHALL act, with one short vibration when that width is crossed; a release below SHALL return the row. Vertical movement SHALL scroll, a touch starting within 24 pixels of the left or right screen edge SHALL NOT swipe, a picked up row SHALL NOT swipe, and a swipe SHALL NOT open the task. The desktop layout has no swiping.

#### Scenario: Swipe right
- **WHEN** the user swipes "Book venue" right past the threshold and releases
- **THEN** it is completed with an Undo offer and leaves To do

#### Scenario: Next step cancelled
- **WHEN** the user swipes right the last next step of a project and cancels the next-step prompt
- **THEN** the task stays open and its row returns

#### Scenario: Short swipe
- **WHEN** the user drags a row slowly a few pixels past the direction lock and releases
- **THEN** the row returns, nothing changes and the task does not open

#### Scenario: From the screen edge
- **WHEN** the user swipes starting 10 pixels from the left screen edge
- **THEN** no row moves

### Requirement: Action bar on the task screen
On the phone's task screen the bottom navigation SHALL NOT be shown; the task's action bar SHALL be docked at the bottom of the window in its place, clear of the bottom safe area, also when the content is shorter than the screen or scrolls.

#### Scenario: Task screen
- **WHEN** a task is opened on the phone
- **THEN** the action bar is at the bottom of the screen and the bottom navigation is not shown

### Requirement: Date fields on the phone
On the phone a date field SHALL be a button showing the date or "No date" that opens a calendar (Monday first, days at least 44 pixels) in a bottom sheet, with the shortcuts "Today" and "Tomorrow", and "No date" when the field has a value and may be empty. A choice SHALL set the date and close the sheet, and counts as a change of the form.

#### Scenario: Shortcut
- **WHEN** the user opens "Due date" in the task sheet and taps "Tomorrow"
- **THEN** the sheet of the calendar closes and the field reads "Tomorrow"

#### Scenario: Required date
- **WHEN** the user opens the date of a finished workout
- **THEN** "No date" is not offered

### Requirement: Time fields on the phone
On the phone a time field SHALL be a button showing the time or "No time" that opens a bottom sheet with an hour wheel (00 to 23) and a minute wheel (00 to 59), starting at the field's value or else the current time, with "Set", and "Clear" when the field has a value and may be empty. Scrolling a wheel SHALL NOT drag the sheet closed, and each wheel SHALL work with the arrow keys.

#### Scenario: Set a time
- **WHEN** the user opens an empty time field, turns the wheels to 07 and 30 and taps "Set"
- **THEN** the field reads "07:30"

#### Scenario: Close without setting
- **WHEN** the user turns a wheel and then closes the sheet
- **THEN** the field keeps its value

### Requirement: Complete sheet on the phone
On the phone, completing a focus session SHALL open one bottom sheet titled "What did you get done?" with what the session ran for and the worked time, the optional note, "Mark as done today" where it is offered, and one full-width "Complete" button. Only when completing leaves the task's project without a next step, the sheet SHALL also ask "What's next?": a field for a new task and the project's other open tasks to pick one or more from, the first five with "Show all" for the rest; in place of the separate prompt of tasks "Prompt after the last next step". Leaving this part empty SHALL skip it. Completing SHALL have the same effects as on the desktop, and "Work logged" SHALL be shown once the sheet is closed. Closing the sheet without "Complete" SHALL change nothing. The note SHALL have the focus on opening only when "What's next?" is not asked.

#### Scenario: One sheet for both questions
- **WHEN** the user completes a session for the last open next step "Draft outline", types a note and the new task "Write intro", and taps "Complete"
- **THEN** the time is logged with the note, "Draft outline" is done, "Write intro" is a next step and no further dialog appears

#### Scenario: Second part left empty
- **WHEN** the user completes such a session with "What's next?" left empty
- **THEN** the task is done and the project has no next step

#### Scenario: Another next step remains
- **WHEN** the user completes a session for a next step while its project has another open one
- **THEN** the sheet does not ask "What's next?"

### Requirement: Failed sync on the Settings tab
While the last sync failed because of the token, the server or the schema version, the Settings entry of the bottom navigation SHALL show a dot and name the failure to assistive technology. A missing network SHALL show the dot only when the last successful sync is more than a day old or there is none.

#### Scenario: Server error
- **WHEN** the last sync failed with a server error
- **THEN** the Settings entry shows a dot

#### Scenario: Briefly offline
- **WHEN** the last sync failed because there was no connection and the last success was an hour ago
- **THEN** the Settings entry shows no dot

### Requirement: Navigation on the project screen
The phone SHALL offer the project screen (see project-detail), and the bottom navigation SHALL stay visible there with "Home" marked as current. A goal SHALL be shown on the phone as text without a link, also in a task's details.

#### Scenario: Home is marked
- **WHEN** a project screen is open on the phone
- **THEN** the bottom navigation is shown with "Home" marked as current

#### Scenario: Task of a goal
- **WHEN** the user opens a task assigned to the goal "Get job" on the phone
- **THEN** "Get job" is shown as text and cannot be tapped
