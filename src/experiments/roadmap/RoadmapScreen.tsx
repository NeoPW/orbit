import { ChevronDown, ChevronLeft, ChevronRight, FolderKanban, ListTodo, Plus, Repeat, Target } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { keyInput } from '../../app/shortcuts/ShortcutProvider.tsx';
import { useLiveQuery } from '../../core/db/live.ts';
import { Button, IconButton } from '../../core/ui/components/Button.tsx';
import { EmptyState } from '../../core/ui/components/EmptyState.tsx';
import { Menu } from '../../core/ui/components/Menu.tsx';
import { SegmentedControl } from '../../core/ui/components/SegmentedControl.tsx';
import { GoalSheet } from '../../features/goals/ui/GoalSheet.tsx';
import { HabitSheet } from '../../features/habits/ui/HabitSheet.tsx';
import type { PlanCreate } from '../../features/plan/ui/sections.ts';
import { ProjectSheet } from '../../features/projects/ui/ProjectSheet.tsx';
import { TaskSheet } from '../../features/tasks/ui/TaskSheet.tsx';
import { loadRoadmap, type Item } from './data.ts';
import { Inspector } from './Inspector.tsx';
import { ListView } from './ListView.tsx';
import { NoDateTray } from './NoDateTray.tsx';
import { openPage } from './open-page.ts';
import { zoomBy, type Zoom } from './roadmap.ts';
import styles from './Roadmap.module.css';
import { Timeline, type TimelineHandle } from './Timeline.tsx';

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

/** Plan as a calendar: a lane per goal, with its pace, projects and deadlines. The list keeps the whole original Plan. */
export function RoadmapScreen() {
  const data = useLiveQuery(loadRoadmap);
  const [view, setView] = useState(last.view);
  const [zoom, setZoom] = useState(last.zoom);
  const [selected, setSelected] = useState(last.selected);
  const [creating, setCreating] = useState<PlanCreate | null>(null);
  const lastSelect = useRef<string | null>(null);
  const timeline = useRef<TimelineHandle>(null);

  useEffect(() => {
    Object.assign(last, { view, zoom, selected });
  }, [view, zoom, selected]);

  useEffect(() => {
    if (view !== 'roadmap') return;
    const onKey = (event: KeyboardEvent) => {
      const { editable, dialogOpen, ctrlKey, altKey, metaKey } = keyInput(event);
      if (event.defaultPrevented || editable || dialogOpen || ctrlKey || altKey || metaKey) return;
      if (event.key === '+' || event.key === '=') setZoom((z) => zoomBy(z, 1));
      else if (event.key === '-' || event.key === '−') setZoom((z) => zoomBy(z, -1));
      else if (event.key === '0') timeline.current?.showToday();
      else if (event.key === 'Escape' && selected && document.activeElement === document.body) setSelected(null);
      else if (event.key === 'ArrowDown' && document.activeElement === document.body) timeline.current?.focus();
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, selected]);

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
      <header data-ui="page-header" className={styles.header}>
        <h1>Plan</h1>
        <SegmentedControl label="View" options={VIEWS} value={view} onChange={setView} />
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
