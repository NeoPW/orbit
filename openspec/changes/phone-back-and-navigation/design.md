# Design

The layer stack is `src/core/ui/back-layers.ts`: every open sheet, menu, dialog and picker registers with `useBackLayer(open, onClose)`.

Back does not use extra history entries for open layers: closing a layer by its own button would then have to go back in the history, which is asynchronous and races with a navigation started from inside the layer. Tauri's `onBackButtonPress` takes over the whole button, so the app decides itself.

From Home the task moves to the background instead of finishing the activity, so drafts and timers in memory stay.
