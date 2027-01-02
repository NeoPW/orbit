import { ChevronDown, ChevronLeft, ChevronRight, FolderKanban, ListTodo, Plus, Repeat, Target } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useScreenShortcuts } from '../../../app/shortcuts/screen-keys.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { Button, IconButton } from '../../../core/ui/components/Button.tsx';
import { EmptyState } from '../../../core/ui/components/EmptyState.tsx';
import { Menu } from '../../../core/ui/components/Menu.tsx';
import { SegmentedControl } from '../../../core/ui/components/SegmentedControl.tsx';
import { useIsPhone } from '../../../core/ui/useIsPhone.ts';
import { GoalSheet } from '../../goals/ui/GoalSheet.tsx';
import { HabitSheet } from '../../habits/ui/HabitSheet.tsx';
import type { PlanCreate } from './sections.ts';
import { ProjectSheet } from '../../projects/ui/ProjectSheet.tsx';
import { TaskSheet } from '../../tasks/ui/TaskSheet.tsx';
import { loadRoadmap, type Item } from '../data/roadmap-loader.ts';
import { Inspector } from './roadmap/Inspector.tsx';
import { ListView } from './ListView.tsx';
import { NoDateTray } from './roadmap/NoDateTray.tsx';
import { openPage } from './roadmap/open-page.ts';
import { zoomBy, type Zoom } from '../domain/roadmap.ts';
import styles from './roadmap/Roadmap.module.css';
import { Timeline, type TimelineHandle } from './roadmap/Timeline.tsx';

type View = 'roadmap' | 'list';

const VIEWS: { value: View; label: string }[] = [
  { value: 'roadmap', label: 'Roadmap' },
  { value: 'list', label: 'List' },
];

const ZOOM_OPTIONS: { value: Zoom; label: string }[] = [
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
  { value: 'year', label: 'Year' },
];

const NEW_ITEMS: { kind: PlanCreate; label: string; icon: ReactNode }[] = [
  { kind: 'goal', label: 'Goal', icon: <Target /> },
  { kind: 'project', label: 'Project', icon: <FolderKanban /> },
  { kind: 'task', label: 'Task', icon: <ListTodo /> },
  { kind: 'habit', label: 'Habit', icon: <Repeat /> },
];

/** What Plan showed last, so coming back from a goal's page finds it as it was. */
const last: { view: View; zoom: Zoom; selected: string | null } = { view: 'roadmap', zoom: 'quarter', selected: null };

/** Plan as a calendar: a lane per goal, with its pace, projects and deadlines. The list keeps everything else. */
export function PlanScreen() {
  const isPhone = useIsPhone();
  const data = useLiveQuery(loadRoadmap);
  const [chosen, setView] = useState(last.view);
  // The calendar needs the width of a desktop window.
  const view = isPhone ? 'list' : chosen;
  const [zoom, setZoom] = useState(last.zoom);
  const [selected, setSelected] = useState(last.selected);
  const [creating, setCreating] = useState<PlanCreate | null>(null);
  const lastSelect = useRef<string | null>(null);
  const timeline = useRef<TimelineHandle>(null);

  useEffect(() => {
    Object.assign(last, { view: chosen, zoom, selected });
  }, [chosen, zoom, selected]);

  // The keys within the calendar are in Timeline.
  useScreenShortcuts(
    view !== 'roadmap'
      ? null
      : ({ action }) => {
          const nothingFocused = document.activeElement === document.body;
          if (action === 'plan-zoom-in') setZoom((z) => zoomBy(z, 1));
          else if (action === 'plan-zoom-out') setZoom((z) => zoomBy(z, -1));
          else if (action === 'plan-today') timeline.current?.showToday();
          else if (action === 'plan-deselect' && nothingFocused) setSelected(null);
          else if (action === 'plan-rows' && nothingFocused) timeline.current?.focus();
        },
  );

  function select(id: string) {
    lastSelect.current = id;
    setSelected(id);
  }

  // The second click of a double click may hit the inspector that the first one opened, so it is caught for both.
  function onClickCapture(event: MouseEvent) {
    const target = event.detail === 2 ? items.find((i) => i.id === lastSelect.current) : undefined;
    lastSelect.current = null;
    if (!target) return;
    event.stopPropagation();
    openPage(target);
  }

  const items: Item[] = data ? [...data.lanes.flatMap((lane) => (lane.goal ? [lane.goal, ...lane.projects] : lane.projects)), ...data.undated.items] : [];
  const item = items.find((i) => i.id === selected) ?? null;
  const empty = data && items.length === 0 && data.otherTasks.length === 0 && data.undated.tasks.length === 0;

  return (
    <div className={styles.screen} data-roadmap={view}>
      <header className={styles.header}>
        <h1>Plan</h1>
        {!isPhone && <SegmentedControl label="View" options={VIEWS} value={view} onChange={setView} />}
        <div className={styles.controls}>
          {view === 'roadmap' && !empty && (
            <>
              <div className={styles.pan}>
                <IconButton label="Earlier" icon={<ChevronLeft />} onClick={() => timeline.current?.pan(-1)} />
                <Button variant="ghost" title="Show today (0)" aria-keyshortcuts="0" onClick={() => timeline.current?.showToday()}>
                  Today
                </Button>
                <IconButton label="Later" icon={<ChevronRight />} onClick={() => timeline.current?.pan(1)} />
              </div>
              <span title="Zoom (+ and −)">
                <SegmentedControl label="Zoom" options={ZOOM_OPTIONS} value={zoom} onChange={setZoom} />
              </span>
            </>
          )}
          <Menu
            label="New"
            trigger={(props) => (
              <Button variant="primary" icon={<Plus />} {...props}>
                New
                <ChevronDown />
              </Button>
            )}
            items={NEW_ITEMS.map(({ kind, label, icon }) => ({ label, icon, onSelect: () => setCreating(kind) }))}
          />
        </div>
      </header>

      {view === 'list' && <ListView onCreate={setCreating} />}
      {view === 'roadmap' && empty && (
        <EmptyState
          icon={Target}
          text="A goal with a start and an end date starts the roadmap"
          action={
            <Button variant="primary" icon={<Plus />} onClick={() => setCreating('goal')}>
              New goal
            </Button>
          }
        />
      )}
      {view === 'roadmap' && data && !empty && (
        <div className={styles.workspace} data-workspace onClickCapture={onClickCapture}>
          <div className={styles.main}>
            <Timeline ref={timeline} data={data} zoom={zoom} selected={item?.id ?? null} onSelect={select} onDeselect={() => setSelected(null)} onNewGoal={() => setCreating('goal')} />
            <NoDateTray undated={data.undated} selected={item?.id ?? null} onSelect={select} />
          </div>
          {item && (
            <Inspector
              key={item.id}
              item={item}
              projects={data.lanes.find((lane) => lane.goal?.id === item.id)?.projects ?? []}
              onSelect={select}
              onClose={() => {
                setSelected(null);
                timeline.current?.focus(item.id);
              }}
            />
          )}
        </div>
      )}

      {creating === 'goal' && <GoalSheet onClose={() => setCreating(null)} />}
      {creating === 'project' && <ProjectSheet onClose={() => setCreating(null)} />}
      {creating === 'task' && <TaskSheet onClose={() => setCreating(null)} />}
      {creating === 'habit' && <HabitSheet onClose={() => setCreating(null)} />}
    </div>
  );
}
