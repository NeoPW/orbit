import { Check, ChevronDown, ChevronUp, FolderKanban, ListTodo, NotebookPen, Play, Plus, Repeat } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { withShortcut } from '../../../app/shortcuts/keys.ts';
import { useScreenShortcuts } from '../../../app/shortcuts/screen-keys.ts';
import { useServices } from '../../../app/services.ts';
import { useFormatDay } from '../../../core/dates/useFormatDate.ts';
import { useToday } from '../../../core/dates/today.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { navigate } from '../../../core/routing/useRoute.ts';
import { AnimatedList } from '../../../core/ui/components/AnimatedList.tsx';
import { Button } from '../../../core/ui/components/Button.tsx';
import { tapFeedback } from '../../../core/ui/haptics.ts';
import { useIsPhone } from '../../../core/ui/useIsPhone.ts';
import { Chip } from '../../../core/ui/components/Chip.tsx';
import { ListRow } from '../../../core/ui/components/ListRow.tsx';
import { Checkbox } from '../../../core/ui/components/Checkbox.tsx';
import { DeadlineBadge } from '../../../core/ui/components/DeadlineBadge.tsx';
import { EmptyState } from '../../../core/ui/components/EmptyState.tsx';
import { FloatingButton } from '../../../core/ui/components/FloatingButton.tsx';
import { PageHeader } from '../../../core/ui/components/PageHeader.tsx';
import { Tile } from '../../../core/ui/components/Tile.tsx';
import { checkHabit, uncheckHabit } from '../../habits/data/habits-repository.ts';
import { moveIntoTodo, moveOutOfTodo, moveTask, moveTodoTask, reopenTask, type Task } from '../../tasks/data/tasks-repository.ts';
import { LogWorkSheet } from '../../work-log/ui/LogWorkSheet.tsx';
import { TodayTile } from '../../timeline/ui/TodayTile.tsx';
import { TaskList, type ListDrag } from '../../tasks/ui/TaskRow.tsx';
import { insertionIndex, useRowDrag } from '../../tasks/ui/useRowDrag.ts';
import { dropMarker, homeDrop, type DropRow, type HomeDrop } from '../domain/home-drop.ts';
import { TaskSheet } from '../../tasks/ui/TaskSheet.tsx';
import { QuickAddSheet } from '../../tasks/ui/QuickAddSheet.tsx';
import { useOpenTask } from '../../tasks/ui/TaskPopup.tsx';
import { useCompleteTask } from '../../tasks/ui/useCompleteTask.ts';
import { DailyNoteField } from '../../daily-notes/ui/DailyNoteField.tsx';
import { FocusPanel } from '../../timer/ui/FocusPanel.tsx';
import { useStartFocus } from '../../timer/ui/useStartFocus.ts';
import { listActiveProjects, listDoneToday, listHabitsForToday, listMoreTodo, listTodo, type HabitItem } from '../data/home-queries.ts';
import styles from './HomeScreen.module.css';
import { PhoneHabits } from './PhoneHabits.tsx';
import { areaColor } from '../../../core/ui/colors.ts';

const clock = () => new Date();

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

function weekday(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', {
    weekday: 'long',
  });
}

/** The blocks of Home with their behaviour (shortcuts, dragging, sheets), for a layout to place. Use each one at most once. */
export interface HomeParts {
  header: ReactNode;
  focus: ReactNode;
  note: ReactNode;
  habits: ReactNode;
  todo: ReactNode;
  /** Null while nothing is done today. */
  done: ReactNode;
  timeline: ReactNode;
  projects: ReactNode;
  data: {
    todo: Awaited<ReturnType<typeof listTodo>>;
    more: Awaited<ReturnType<typeof listMoreTodo>>;
    projects: Awaited<ReturnType<typeof listActiveProjects>>;
    habits: HabitItem[];
    done: Awaited<ReturnType<typeof listDoneToday>>;
  };
  /** Local date, `yyyy-mm-dd`. */
  today: string;
  toggleHabit: (habit: HabitItem) => void;
  createTask: () => void;
  logWork: () => void;
}

/** Home; `arrange` places its blocks differently (design experiments). */
export function HomeScreen({ arrange }: { arrange?: (parts: HomeParts) => ReactNode } = {}) {
  const { db } = useServices();
  const today = useToday();
  const isPhone = useIsPhone();
  const formatDay = useFormatDay();
  const complete = useCompleteTask();
  const openTask = useOpenTask();
  const { start } = useStartFocus();
  const data = useLiveQuery(
    async (database) => {
      const [todo, more, projects, habits, done] = await Promise.all([
        listTodo(database),
        listMoreTodo(database),
        listActiveProjects(database),
        listHabitsForToday(database, today),
        listDoneToday(database, today),
      ]);
      return { todo, more, projects, habits, done };
    },
    [today],
  );
  const [creating, setCreating] = useState(false);
  const [logging, setLogging] = useState(false);
  // The more tasks under To do: listed whenever Home opens; the toggle hides them until Home is left.
  const [showMore, setShowMore] = useState(true);
  const moreItems = data?.more ?? [];
  const expanded = showMore && moreItems.length > 0;

  // One drag over To do and the more tasks (see domain/home-drop.ts).
  const dragArea = useRef<HTMLDivElement>(null);
  const refocus = useRef<{ id: string; zone: 'todo' | 'more' } | null>(null);
  const rowsOf = (items: { task: Task }[]): DropRow[] => items.map(({ task }) => ({ id: task.id, projectId: task.projectId }));
  const todoRows = rowsOf(data?.todo ?? []);
  const moreRows = expanded ? rowsOf(moreItems) : [];
  const homeDrag = useRowDrag<NonNullable<HomeDrop>>({
    container: dragArea,
    resolve: (id, y, area) => {
      // Above the toggle is To do; without a toggle, a little below the last To do row.
      const todoArea = area.rows.filter((r) => r.zone === 'todo');
      const lastTodo = todoArea[todoArea.length - 1];
      const boundary = area.boundary ?? (lastTodo ? lastTodo.bottom + 16 : Number.NEGATIVE_INFINITY);
      const zone = y < boundary ? 'todo' : 'more';
      const index = insertionIndex(
        area.rows.filter((r) => r.zone === zone),
        id,
        y,
      );
      return homeDrop(id, todoRows, moreRows, { zone, index });
    },
    onDrop: (id, drop) => {
      if (drop.kind === 'todo') void moveTodoTask(db, clock, id, drop.index);
      else if (drop.kind === 'into') void moveIntoTodo(db, clock, id, drop.index);
      else if (drop.kind === 'within') void moveTask(db, clock, id, drop.index);
      else {
        setShowMore(true);
        void moveOutOfTodo(db, clock, id, drop.index);
      }
    },
  });
  const marker = homeDrag.drag ? dropMarker(homeDrag.drag.id, todoRows, moreRows, homeDrag.drag.target) : null;
  const listDrag: ListDrag = {
    dragging: homeDrag.drag,
    start: homeDrag.start,
    marker: (taskId) => (marker?.id === taskId ? marker.side : null),
  };
  // A drop that leaves To do for a project group not shown yet marks the toggle.
  const dropOnToggle = homeDrag.drag?.target?.kind === 'out' && marker === null;

  // Alt+↓ on the last To do task and Alt+↑ on the first task of a project group move it to the other list.
  function moveBeyond(task: Task, direction: 'up' | 'down') {
    if (direction === 'down' && task.projectId && task.isNextStep) {
      refocus.current = { id: task.id, zone: 'more' };
      setShowMore(true);
      void moveOutOfTodo(db, clock, task.id, 0);
    } else if (direction === 'up' && !task.isNextStep) {
      refocus.current = { id: task.id, zone: 'todo' };
      void moveIntoTodo(db, clock, task.id, data?.todo.length ?? 0);
    }
  }
  // After such a move the row shows up in the other list (the old row may still be leaving); give its handle the focus back.
  useEffect(() => {
    if (!refocus.current) return;
    const { id, zone } = refocus.current;
    const handle = dragArea.current?.querySelector<HTMLElement>(`[data-task-id="${id}"][data-zone="${zone}"] [data-handle]`);
    if (handle) {
      handle.focus();
      refocus.current = null;
    }
  }, [data]);
  // One keyboard highlight on Home: a To do task (the ranked ones, then the expanded ones) or a habit chip.
  const [highlight, setHighlight] = useState<{ list: 'task' | 'habit'; index: number } | null>(null);
  const todoTasks = [...(data?.todo ?? []), ...(expanded ? moreItems : [])].map((item) => item.task);
  const habitItems = data?.habits ?? [];
  const listLength = (list: 'task' | 'habit') => (list === 'task' ? todoTasks.length : habitItems.length);
  const highlighted =
    highlight === null || listLength(highlight.list) === 0
      ? null
      : { ...highlight, index: Math.min(highlight.index, listLength(highlight.list) - 1) };
  const highlightedTask = highlighted?.list === 'task' ? todoTasks[highlighted.index] : undefined;
  const highlightedHabit = highlighted?.list === 'habit' ? habitItems[highlighted.index] : undefined;

  // A click anywhere ends keyboard navigation.
  useEffect(() => {
    if (highlight === null) return;
    const clear = () => setHighlight(null);
    window.addEventListener('mousedown', clear);
    return () => window.removeEventListener('mousedown', clear);
  }, [highlight]);

  // J/K and up/down through the To do list (wrapping), left/right through the habits, 1–9 highlight a task and
  // Shift+1–9 a habit; Space, X and Enter act on what is highlighted (see openspec keyboard-shortcuts).
  useScreenShortcuts((match) => {
    const tasks = todoTasks.length;
    const habitCount = habitItems.length;
    const at = highlighted;
    switch (match.action) {
      // Up and down wrap around the To do list; from a habit they start at the first task.
      case 'todo-next':
        if (tasks === 0) return;
        return setHighlight({ list: 'task', index: at?.list === 'task' ? (at.index + 1) % tasks : 0 });
      case 'todo-prev':
        if (tasks === 0) return;
        return setHighlight({ list: 'task', index: at?.list === 'task' ? (at.index - 1 + tasks) % tasks : 0 });
      case 'habit-prev':
      case 'habit-next': {
        if (habitCount === 0) return;
        const step = match.action === 'habit-next' ? 1 : -1;
        const index = at?.list === 'habit' ? Math.min(Math.max(at.index + step, 0), habitCount - 1) : 0;
        return setHighlight({ list: 'habit', index });
      }
      case 'todo-select-n':
        return (match.index ?? -1) < tasks ? setHighlight({ list: 'task', index: match.index ?? 0 }) : undefined;
      case 'habit-select-n':
        return (match.index ?? -1) < habitCount ? setHighlight({ list: 'habit', index: match.index ?? 0 }) : undefined;
      case 'todo-clear':
        return setHighlight(null);
      case 'todo-more':
        if (moreItems.length > 0) setShowMore(!showMore);
        return;
      case 'todo-start':
        if (highlightedTask) return void start({ taskId: highlightedTask.id });
        if (highlightedHabit) return void start({ habitId: highlightedHabit.id });
        return;
      case 'todo-complete':
      case 'todo-open':
        if (highlightedTask)
          return match.action === 'todo-complete' ? void complete(highlightedTask) : openTask(highlightedTask.id);
        if (highlightedHabit) {
          void (highlightedHabit.checked
            ? uncheckHabit(db, clock, highlightedHabit.id, today)
            : checkHabit(db, clock, highlightedHabit.id, today));
        }
        return;
    }
  });

  if (!data) return null;
  const { todo, more, projects, habits, done } = data;
  const itemByTask = new Map([...todo, ...more].map((item) => [item.task.id, item]));
  const todoRowProps = (task: Task) => ({
    compact: true,
    highlighted: highlightedTask?.id === task.id,
    context: itemByTask.get(task.id)?.context ?? undefined,
    projectColor: itemByTask.get(task.id)?.projectColor,
    projectName: itemByTask.get(task.id)?.projectTitle ?? undefined,
    onStartFocus: () => void start({ taskId: task.id }),
  });

  function toggleHabit(habit: HabitItem) {
    if (!habit.checked) tapFeedback();
    void (habit.checked ? uncheckHabit(db, clock, habit.id, today) : checkHabit(db, clock, habit.id, today));
  }

  const parts: HomeParts = {
    header: (
      <PageHeader
        title={`${weekday(today)} ${formatDay(today)}`}
        actions={
          // The phone's "New task" floats at the bottom instead.
          isPhone ? undefined : (
            <>
              <Button variant="primary" icon={<Plus />} onClick={() => setCreating(true)} title={withShortcut('New task', 'new-task')}>
                New task
              </Button>
              <Button icon={<NotebookPen />} onClick={() => setLogging(true)} title={withShortcut('Log work', 'log-work')}>
                Log work
              </Button>
            </>
          )
        }
      />
    ),
    focus: <FocusPanel projects={projects} />,
    note: <DailyNoteField date={today} />,
    habits: (
          <Tile
            title={<h2 className={styles.tileTitle}>Habits due today</h2>}
            actions={
              habits.length > 0 ? (
                <span className={styles.count}>
                  {habits.filter((h) => h.checked).length} of {habits.length} done
                </span>
              ) : undefined
            }
          >
            {habits.length === 0 ? (
              <EmptyState
                icon={Repeat}
                text="No habits due today"
                // Plan is a desktop screen; the phone has no action to offer here.
                action={isPhone ? undefined : <Button onClick={() => navigate({ name: 'plan' })}>Open Plan</Button>}
              />
            ) : isPhone ? (
              <PhoneHabits
                habits={habits}
                highlightedId={highlightedHabit?.id}
                onToggle={toggleHabit}
                onStart={(habit) => void start({ habitId: habit.id })}
              />
            ) : (
              <div className={styles.habits}>
                {habits.map((habit) => (
                  <div
                    key={habit.id}
                    ref={highlightedHabit?.id === habit.id ? (node) => node?.scrollIntoView({ block: 'nearest' }) : undefined}
                    className={`${styles.habitRow} ${highlightedHabit?.id === habit.id ? styles.highlighted : ''}`}
                    data-highlighted={highlightedHabit?.id === habit.id || undefined}
                  >
                    <button
                      type="button"
                      className={`${styles.habit} ${habit.checked ? styles.checked : ''}`}
                      aria-pressed={habit.checked}
                      onClick={() => toggleHabit(habit)}
                    >
                      <span className={styles.habitBox} aria-hidden="true">
                        {habit.checked && <Check />}
                      </span>
                      <span className={styles.habitTitle}>{habit.title}</span>
                      {habit.label && (
                        <span
                          className={styles.habitLabel}
                          style={habit.projectColor ? ({ '--pc': habit.projectColor } as CSSProperties) : undefined}
                        >
                          {habit.projectColor && <span className={styles.habitDot} aria-hidden="true" />}
                          {habit.label}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      className={styles.habitStart}
                      aria-label={`Start focus on ${habit.title}`}
                      title="Start focus"
                      onClick={() => void start({ habitId: habit.id })}
                    >
                      <Play aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Tile>
    ),
    todo: (
          <Tile title={<h2 className={styles.tileTitle}>To do</h2>} actions={<span className={styles.count}>{todo.length}</span>}>
            <div ref={dragArea}>
              {todo.length === 0 ? (
                <EmptyState
                  icon={ListTodo}
                  text="Nothing to do"
                  action={
                    <Button variant="primary" icon={<Plus />} onClick={() => setCreating(true)}>
                      New task
                    </Button>
                  }
                />
              ) : (
                <div className={styles.todoList}>
                  <TaskList
                    tasks={todo.map((item) => item.task)}
                    label="To do"
                    rowProps={todoRowProps}
                    grouped={false}
                    onMove={(taskId, toIndex) => void moveTodoTask(db, clock, taskId, toIndex)}
                    onMoveBeyond={moveBeyond}
                    drag={listDrag}
                    zone="todo"
                  />
                </div>
              )}
              {more.length > 0 && (
                <button
                  type="button"
                  className={`${styles.moreToggle} ${dropOnToggle ? styles.moreToggleDrop : ''}`}
                  data-drop-boundary
                  aria-expanded={expanded}
                  aria-label={expanded ? 'Show less' : `Show ${more.length} more`}
                  title={withShortcut(expanded ? 'Show less' : `Show ${more.length} more`, 'todo-more')}
                  onClick={() => setShowMore(!expanded)}
                >
                  {expanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
                  {more.length}
                </button>
              )}
              {expanded && (
                <div className={styles.todoList}>
                  <TaskList
                    tasks={more.map((item) => item.task)}
                    label="More tasks"
                    rowProps={todoRowProps}
                    groupOf={(task, tasks) => tasks.filter((t) => t.projectId === task.projectId)}
                    onMove={(taskId, toIndex) => void moveTask(db, clock, taskId, toIndex)}
                    onMoveBeyond={moveBeyond}
                    drag={listDrag}
                    zone="more"
                  />
                </div>
              )}
            </div>
          </Tile>
    ),
    done: done.length > 0 ? (
            <Tile title={<h2 className={styles.tileTitle}>Done today</h2>} actions={<span className={styles.count}>{done.length}</span>}>
              <div className={styles.todoList}>
                {done.map((item) => (
                  <ListRow
                    key={item.task.id}
                    muted
                    leading={
                      <Checkbox
                        checked
                        label={<span className="visually-hidden">Reopen {item.task.title}</span>}
                        onChange={() => void reopenTask(db, clock, item.task.id)}
                      />
                    }
                    title={item.task.title}
                    onOpen={() => openTask(item.task.id)}
                    meta={
                      <>
                        {item.projectTitle && item.projectColor ? (
                          <Chip projectColor={item.projectColor}>{item.projectTitle}</Chip>
                        ) : (
                          item.context && <span>{item.context}</span>
                        )}
                        {item.task.completedAt && <span>{timeOf(item.task.completedAt)}</span>}
                      </>
                    }
                  />
                ))}
              </div>
            </Tile>
          ) : null,
    timeline: <TodayTile onLogWork={() => setLogging(true)} />,
    projects: (
      <>
            <div className={styles.sideHead}>
              <h2 className={styles.tileTitle}>Active projects</h2>
              <span className={styles.count}>{projects.length}</span>
            </div>
            <div className={styles.sideBody}>
              {projects.length === 0 ? (
                <EmptyState
                  icon={FolderKanban}
                  text="No active projects"
                  action={<Button onClick={() => navigate({ name: 'plan' })}>Open Plan</Button>}
                />
              ) : (
                <div className={styles.projects}>
                  {projects.map(({ view, area, tasks: cardTasks, openCount }) => (
                    <Tile
                      key={view.project.id}
                      data-morph={`project:${view.project.id}`}
                      as="article"
                      color={view.color}
                      tinted
                      title={
                        <button
                          type="button"
                          className={styles.projectTitle}
                          onClick={() => navigate({ name: 'project', id: view.project.id })}
                        >
                          {area && (
                            <span
                              className={styles.dot}
                              style={{ '--area-color': areaColor(area) } as CSSProperties}
                              title={area.name}
                              aria-hidden="true"
                            />
                          )}
                          {view.project.title}
                        </button>
                      }
                      actions={view.deadline && <DeadlineBadge deadline={view.deadline.date} inherited={view.deadline.inherited} />}
                    >
                      {cardTasks.length > 0 && (
                        <AnimatedList
                          items={cardTasks}
                          getKey={(task: Task) => task.id}
                          label={`Open tasks of ${view.project.title}`}
                          renderItem={(task: Task) => (
                            <div className={styles.step}>
                              <Checkbox
                                checked={false}
                                label={<span className="visually-hidden">Complete {task.title}</span>}
                                onChange={() => void complete(task)}
                              />
                              <button type="button" className={styles.stepOpen} onClick={() => openTask(task.id)}>
                                {task.title}
                              </button>
                            </div>
                          )}
                        />
                      )}
                      {openCount > cardTasks.length && (
                        <button
                          type="button"
                          className={styles.moreTasks}
                          onClick={() => navigate({ name: 'project', id: view.project.id })}
                        >
                          +{openCount - cardTasks.length} more
                        </button>
                      )}
                    </Tile>
                  ))}
                </div>
              )}
            </div>
      </>
    ),
    data,
    today,
    toggleHabit,
    createTask: () => setCreating(true),
    logWork: () => setLogging(true),
  };

  return (
    <>
      {arrange ? arrange(parts) : <DefaultArrangement parts={parts} isPhone={isPhone} />}
      {creating && (isPhone ? <QuickAddSheet onClose={() => setCreating(false)} /> : <TaskSheet onClose={() => setCreating(false)} />)}
      {logging && <LogWorkSheet onClose={() => setLogging(false)} />}
      {isPhone && <FloatingButton label="New task" icon={<Plus />} onClick={() => setCreating(true)} />}
    </>
  );
}

function DefaultArrangement({ parts, isPhone }: { parts: HomeParts; isPhone: boolean }) {
  return (
    <>
      {parts.header}
      <div className={styles.layout}>
        <div className={styles.main}>
          {parts.focus}
          {parts.note}
          {parts.habits}
          {parts.todo}
          {parts.done}
        </div>
        {!isPhone && (
          <aside className={styles.side}>
            {parts.timeline}
            {parts.projects}
          </aside>
        )}
      </div>
    </>
  );
}
