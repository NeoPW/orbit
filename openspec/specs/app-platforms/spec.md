# app-platforms Specification

## Purpose

Defines where Orbit runs: as an installable desktop application, which is the main way to use it, and as a browser build of the same app, and how the app knows which of the two it is running as.

## Requirements

### Requirement: Installable desktop app on Linux
A release build SHALL produce installable Linux packages (a `.deb` package and an AppImage). The installed app SHALL be named "Orbit", SHALL show the Orbit icon in the application launcher and window, and SHALL open a window titled "Orbit".

#### Scenario: Install and start
- **WHEN** the `.deb` package from a release build is installed and Orbit is started from the launcher
- **THEN** a window titled "Orbit" opens showing the app, and the launcher entry shows the name "Orbit" with the Orbit icon

#### Scenario: AppImage
- **WHEN** the AppImage from a release build is made executable and started
- **THEN** the same app opens without installing anything

### Requirement: Desktop window size
The desktop window SHALL be resizable. It SHALL open at 1280 × 800 logical pixels, or smaller when the screen is smaller, and SHALL NOT be resizable below 800 × 600.

#### Scenario: First start
- **WHEN** the desktop app starts on a 1920 × 1080 screen
- **THEN** the window is 1280 × 800

#### Scenario: Minimum size
- **WHEN** the user drags the window edge to make it smaller than 800 × 600
- **THEN** the window stops shrinking at 800 × 600

### Requirement: Desktop app works offline
The desktop app SHALL start and show its interface without a network connection. All code, styles, fonts and images it needs SHALL be bundled with the app; it SHALL NOT load any of them from the network.

#### Scenario: Start without network
- **WHEN** the computer has no network connection and Orbit is started
- **THEN** the app opens and looks the same as with a connection

### Requirement: Development builds beside the release
Development runs of the desktop app SHALL use an application identity different from the release app's, named "Orbit Dev", so that they keep their own app data and run next to an installed release without touching its data.

#### Scenario: Run during development
- **WHEN** a development run is started on a computer where the release app is installed
- **THEN** its window is titled "Orbit Dev", and the release app's data directory is not used or changed

### Requirement: Browser build
The same app SHALL build to static files that run in current versions of Chrome and Firefox, with the page title "Orbit" and the Orbit icon as the favicon.

#### Scenario: Open in the browser
- **WHEN** the browser build is served and opened in Chrome or Firefox
- **THEN** the app starts, and the tab shows the Orbit icon and the title "Orbit"

### Requirement: Platform detection
The app SHALL determine at startup whether it runs as the desktop app or in a browser. Features that exist only on the desktop SHALL be offered only when it runs as the desktop app, and the browser build SHALL start without errors even though desktop-only interfaces are missing.

#### Scenario: Running as the desktop app
- **WHEN** the app runs inside the desktop app
- **THEN** it reports the platform as desktop

#### Scenario: Running in a browser
- **WHEN** the app runs in a browser tab
- **THEN** it reports the platform as browser, and no error about missing desktop interfaces appears in the console

### Requirement: Keeps running in the tray
Closing the desktop window SHALL hide it and keep Orbit running with an icon in the system tray, so reminders and the focus timer keep working. Clicking the tray icon or its "Open Orbit" entry SHALL show the window again; its "Quit" entry SHALL end the app. The browser build has no tray.

#### Scenario: Close the window
- **WHEN** the user closes the desktop window
- **THEN** the window disappears and the Orbit icon stays in the tray

#### Scenario: Open again
- **WHEN** the window is hidden and the user clicks the tray icon
- **THEN** the window is shown on the screen it was on, with the same page

#### Scenario: Quit
- **WHEN** the user chooses "Quit" in the tray menu
- **THEN** Orbit ends and the tray icon disappears

### Requirement: Installable Android app
A build for Android SHALL produce an installable app (an APK) named "Orbit" that shows the Orbit icon in the launcher, opens full screen and starts with the same app as the desktop and browser builds. A release build SHALL be signed with the developer's own key when one is configured, and SHALL NOT allow unencrypted (http) network traffic.

#### Scenario: Install and start
- **WHEN** the debug APK is installed on an Android phone and Orbit is started from the launcher
- **THEN** the app opens full screen showing the Home screen, and the launcher entry shows the name "Orbit" with the Orbit icon

#### Scenario: Signed release APK
- **WHEN** a key is configured and the release build is run
- **THEN** the resulting APK is signed with that key and installs on a phone, and Orbit starts as in the debug build

#### Scenario: Release without a key
- **WHEN** no key is configured and the release build is run
- **THEN** the build still completes and produces an unsigned APK

#### Scenario: No http in release
- **WHEN** the release APK tries to reach a server over http
- **THEN** Android blocks the connection; https servers work

### Requirement: Android app works offline
The Android app SHALL start and show its interface without a network connection, keep its data in the app's own storage, and bundle all code, styles, fonts and images it needs.

#### Scenario: Start without network
- **WHEN** the phone is in airplane mode and Orbit is started
- **THEN** the app opens, shows the tasks stored on the phone, and a task can still be completed

### Requirement: Android platform
The app SHALL report its platform as `android` when it runs in the Android app. Features that exist only on the desktop (tray, desktop notifications, window sizing) SHALL NOT be offered or started on Android, and the Android app SHALL start without errors without them.

#### Scenario: Running as the Android app
- **WHEN** the app runs inside the Android app
- **THEN** it reports the platform as android and shows no tray or desktop notification code paths

#### Scenario: Desktop and browser unchanged
- **WHEN** the app runs as the desktop app or in a browser
- **THEN** it reports desktop or browser as before

### Requirement: Window opens maximised
The desktop app's window SHALL open maximised (filling the screen with its title bar, not fullscreen), in the release and the development build. It SHALL stay resizable.

#### Scenario: Start the app
- **WHEN** the user starts the desktop app
- **THEN** its window fills the screen and can be restored to a smaller size

### Requirement: Single desktop instance
Only one desktop Orbit SHALL run at a time. Starting the desktop app while it already runs (with its window shown, minimised or hidden in the tray) SHALL show, unminimise and focus the running app's window on the page it was on, and SHALL NOT start a second app or add a second tray icon. The development build ("Orbit Dev") SHALL count as a different app from the release, so each of them can run once next to the other.

#### Scenario: Start again while hidden in the tray
- **WHEN** Orbit's window is closed to the tray on the Goals page and the user starts Orbit from the launcher
- **THEN** the existing window appears focused on the Goals page, and there is still one Orbit process and one Orbit tray icon

#### Scenario: Start again while the window is open
- **WHEN** Orbit's window is minimised and the user starts Orbit again
- **THEN** the existing window is restored and focused, and no second window opens

#### Scenario: Development run next to the release
- **WHEN** the release Orbit is running and a development run ("Orbit Dev") is started
- **THEN** "Orbit Dev" opens its own window and tray icon, and the release Orbit keeps running unchanged

#### Scenario: Second development run
- **WHEN** "Orbit Dev" is running and the development app is started again
- **THEN** the running "Orbit Dev" window is shown and focused, and no second "Orbit Dev" starts

### Requirement: Portrait on Android
The Android app SHALL be shown in portrait and SHALL NOT rotate with the phone.

#### Scenario: Turn the phone
- **WHEN** the phone is turned to landscape while Orbit is open
- **THEN** Orbit stays in portrait
