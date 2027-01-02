# Design experiments

Each folder here is one idea for a redesign of the desktop app, in one commit. The flask at the bottom right of every
desktop screen (and Settings → Design experiments) switches between the original and the experiments of an area; the
choice stays on this device. The phone layout is never affected.

An experiment is a folder `src/experiments/<id>/` whose `experiment.ts` exports an `Experiment` (`_core/types.ts`) as
default. The registry finds it by itself, so an experiment edits no shared file and reverting its commit removes it.

- **Styles:** while it is on, `<html>` has `data-exp-<id>`. Scope every global rule with `html[data-exp-<id>]` and use
  the `data-ui` hooks of the shared components (`tile`, `tile-header`, `tile-body`, `button`, `icon-button`, `chip`,
  `list-row`, `task-row`, `section`, `page-header`, `progress`, `sheet`, `empty-state`, `focus-panel`, `sidebar`,
  `shell`, `main`, `content`; `dock`, `dock-session`, `day-ribbon`, `now-card`, `now-title`, `timeline`, `timeline-grid`,
  `goal-bar`, `goal-fill`, `goal-gap`, `goal-today`, `inspector` of the experiments; `figure`, `time-bar`, `day-timeline`, `mini-project` of single screens). Components of the experiment use CSS modules and theme tokens.
  Many parts inside single screens carry `data-ui`, `data-part`, `data-pane` or `data-bar` for the looks; search for them
  before adding one, and do not style generated class names.
- **Navigation:** `Nav` replaces the sidebar. **Screens:** `screens` replaces whole screens by route name.
  **Layer:** rendered once beside them. **Home:** `<HomeScreen arrange={(parts) => …} />` places the blocks of Home
  freely and keeps their behaviour.
- Experiments of different areas are on at the same time and must not assume each other.
- Do not import `_core/registry.ts` or `_core/store.ts` from an experiment (import cycle).
- What is on at the first start is `DEFAULT_ON` in `_core/store.ts`.
