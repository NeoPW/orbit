## 1. Start and end

- [x] 1.1 `src/features/work-log/domain/work-log.ts` with tests: one function that turns start, end, the day and now into the work's time and minutes or an error (one time only, over midnight up to 12 hours, same time, future), for Log work (any day up to today) and for the editor (the start is on the entry's day; a timer entry stores its start, others their end). Remove `parseDuration`, `occurrenceTime` and `editedOccurrence` with their tests.
- [x] 1.2 `src/features/work-log/ui/WorkTimeFields.tsx` (new, with CSS): Start and End side by side, the length or the error below, built on `TimeField`, also with the phone's wheels.
- [x] 1.3 `LogWorkSheet.tsx`: use the fields; the end follows the current time until it is changed; the day; an optional day, start and end to open with. `DateField.tsx`: Yesterday instead of Tomorrow on the phone for a day in the past. Times that are only filled in do not count as unsaved input.
- [x] 1.4 `EntryEditor.tsx`: use the fields; a save without a changed time keeps the stored time and minutes. Test in `log-repository.test.ts` that an edited habit entry keeps its check's date, if not covered yet.

## 2. Drag on the day line

- [x] 2.1 `src/features/timeline/domain/day-line.ts` with tests: from two positions on the line to a range, in steps of 5 minutes, in either direction, cut at now and at the start of the axis.
- [x] 2.2 `DayLine.tsx` and `DayLine.module.css`: press, drag and release on free parts, the marked range with its times and length, `Esc` drops it, a cursor that shows where dragging works. Blocks and ticks keep their click and tooltip.
- [x] 2.3 Open `LogWorkSheet` with the range from Home (`DesktopHome.tsx`); closing it removes the mark.

- [x] 2.4 `TodayScreen.tsx`: Log work for the day shown, also on past days.

## 3. Finish

- [x] 3.1 `docs/SPEC.md` §6.1 and §6.8: start, end and day in Log work, start and end in the entry editor, dragging on the day line, Log work on past days on the phone.
- [x] 3.2 `npm run check` once, and the production build.
- [x] 3.3 Look at it in the browser at 1440 px and 360 px and in the desktop app: log by typing, log by dragging, edit an entry, work over midnight.
