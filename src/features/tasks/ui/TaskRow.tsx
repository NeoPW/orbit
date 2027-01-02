import { useEffect, useRef, useState } from 'react';
import { ArrowRight, GripVertical, Play } from 'lucide-react';
import { AnimatedList } from '../../../core/ui/components/AnimatedList.tsx';
import { IconButton } from '../../../core/ui/components/Button.tsx';
import { Checkbox } from '../../../core/ui/components/Checkbox.tsx';
import { Chip } from '../../../core/ui/components/Chip.tsx';
import { deadlineBadge } from '../../../core/dates/deadline.ts';
import { useToday } from '../../../core/dates/today.ts';
import { useSettings } from '../../settings/data/settings.ts';
import { DeadlineBadge } from '../../../core/ui/components/DeadlineBadge.tsx';
import { useFormatDate } from '../../../core/dates/useFormatDate.ts';
import { useIsPhone } from '../../../core/ui/useIsPhone.ts';
import { ListRow } from '../../../core/ui/components/ListRow.tsx';
import type { CSSProperties } from 'react';
import type { Task } from '../data/tasks-repository.ts';
import styles from './TaskRow.module.css';
import { useLongPressDrag } from './useLongPressDrag.ts';
import { insertionIndex, useRowDrag, type DragOrigin } from './useRowDrag.ts';
import { useOpenTask } from './TaskPopup.tsx';
import { useCompleteTask } from './useCompleteTask.ts';
import { SwipeRow } from './SwipeRow.tsx';

export interface TaskRowProps {
  task: Task;
  /** The project or goal the task belongs to, shown in the meta line (Home's To do). */
  context?: string;
  /** Shows a "Start focus" button at the end of the row. */
  onStartFocus?: () => void;
  /** CSS colour of the task's project (`projectColor(p)`); with `projectName` it shows the project chip and a colour rail. */
  projectColor?: string | null;
  /** The project's name, shown in the chip. */
  projectName?: string;
  /** A quieter row (Home's To do): only the project (dot and name in its colour) and the deadline as small text at the right, the start button on hover. */
  compact?: boolean;
  /** Highlighted by the keyboard (Home's To do): outlined, scrolled into view, start button shown. */
  highlighted?: boolean;
  /** The task of Home's Now card, which has its actions: marked "Now" instead of a start button. */
  now?: boolean;
}

/**
 * An open task as a row: a checkbox that completes it (through
 * `useCompleteTask`, with the next-step prompt and Undo), the title, the
 * next-step marker, optional context, and the due date.
 * Clicking the row opens the task page. A row has no menu of its own.
 */
export function TaskRow({
  task,
  context,
  onStartFocus,
  projectColor,
  projectName,
  compact = false,
  highlighted = false,
  now = false,
}: TaskRowProps) {
  const complete = useCompleteTask();
  const openTask = useOpenTask();
  const wrapper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (highlighted) wrapper.current?.scrollIntoView({ block: 'nearest' });
  }, [highlighted]);
  const isPhone = useIsPhone();
  const mark = [highlighted && styles.highlighted, compact && !isPhone && styles.line, now && styles.now].filter(Boolean).map((name) => ` ${name}`).join('');
  const colored = Boolean(projectColor && projectName);
  const hasTags = task.isNextStep || context || task.dueDate || colored;
  const tags = hasTags ? (
    <>
      {task.isNextStep && (
        <Chip tone="primary" icon={<ArrowRight aria-hidden="true" />}>
          Next step
        </Chip>
      )}
      {colored && <Chip projectColor={projectColor ?? undefined}>{projectName}</Chip>}
      {context && !colored && <span>{context}</span>}
      {task.dueDate && <DeadlineBadge deadline={task.dueDate} />}
    </>
  ) : null;
  const row = (
    <ListRow
      leading={
        <Checkbox
          checked={false}
          label={<span className="visually-hidden">Complete {task.title}</span>}
          onChange={() => void complete(task)}
        />
      }
      title={task.title}
      onOpen={() => openTask(task.id)}
      // On the phone the compact tags go under the title, and the start button is always shown (no hover).
      meta={
        compact && isPhone ? (
          <CompactTags task={task} context={context} projectColor={colored ? projectColor : null} projectName={projectName} />
        ) : tags && !compact ? (
          tags
        ) : undefined
      }
      trailing={
        compact || onStartFocus ? (
          <>
            {compact && !isPhone && (
              <CompactTags task={task} context={context} projectColor={colored ? projectColor : null} projectName={projectName} />
            )}
            {now ? (
              <span className={styles.nowMark}>Now</span>
            ) : onStartFocus && (
              <span className={compact && !isPhone ? styles.startOnHover : undefined}>
                <IconButton label={`Start focus on ${task.title}`} icon={<Play />} onClick={onStartFocus} />
              </span>
            )}
          </>
        ) : undefined
      }
    />
  );
  // On the phone the row can be swiped, inside its outline.
  const content = isPhone ? <SwipeRow task={task}>{row}</SwipeRow> : row;
  return colored ? (
    <div
      ref={wrapper}
      data-ui="task-row"
      className={`${styles.colored} ${compact ? styles.outlined : ''}${mark}`}
      data-highlighted={highlighted || undefined}
      style={{ '--pc': projectColor } as CSSProperties}
    >
      {content}
    </div>
  ) : compact ? (
    <div ref={wrapper} data-ui="task-row" className={`${styles.outlined} ${styles.neutral}${mark}`} data-highlighted={highlighted || undefined}>
      {content}
    </div>
  ) : (
    content
  );
}

/** Project and deadline as small text; colour carries the meaning (project colour, red when overdue, amber when soon). */
function CompactTags({
  task,
  context,
  projectColor,
  projectName,
}: {
  task: Task;
  context?: string;
  projectColor: string | null | undefined;
  projectName?: string;
}) {
  const today = useToday();
  const { settings } = useSettings();
  const formatDate = useFormatDate();
  const badge = task.dueDate ? deadlineBadge(task.dueDate, today, settings.leadDays, formatDate) : null;
  const label = projectColor ? projectName : context;
  if (!label && !badge) return null;
  return (
    <span className={styles.compact} style={projectColor ? ({ '--pc': projectColor } as CSSProperties) : undefined}>
      {label && (
        <span className={styles.compactProject}>
          {projectColor && <span className={styles.compactDot} aria-hidden="true" />}
          <span className={styles.compactName}>{label}</span>
        </span>
      )}
      {badge && (
        <span className={`${styles.compactDue} ${badge.tone === 'overdue' ? styles.overdue : badge.tone === 'soon' ? styles.soon : ''}`}>
          {badge.label}
        </span>
      )}
    </span>
  );
}

export type DropMarker = 'before' | 'after' | null;

/** A drag shared by several lists (Home's To do and the more tasks), owned by their common parent. */
export interface ListDrag {
  /** The dragged task and how far it moved, in pixels. */
  dragging: { id: string; dy: number } | null;
  start: (event: DragOrigin, taskId: string) => void;
  /** Where the drop line shows for a row. */
  marker: (taskId: string) => DropMarker;
}

export interface TaskListProps {
  tasks: Task[];
  /** Extras for a row, for example `context`. */
  rowProps?: (task: Task) => Omit<TaskRowProps, 'task'>;
  label?: string;
  /**
   * Makes the rows reorderable (a project's open tasks): called with the task and its new index within its group
   * (the next steps, or the other tasks). Rows can be dragged by their handle, or moved with `Alt+↑` / `Alt+↓` on it;
   * on the phone there is no handle and a long press picks the row up.
   */
  onMove?: (taskId: string, toIndex: number) => void;
  /** Whether next steps and other tasks are separate groups for `onMove` (a project's list); false for one flat list (Home's To do). Default true. */
  grouped?: boolean;
  /** The group a task moves in; overrides `grouped` (Home's more tasks: the tasks of its project). */
  groupOf?: (task: Task, tasks: Task[]) => Task[];
  /** Called by `Alt+↑` on the first or `Alt+↓` on the last task of a group, which cannot move further in this list. */
  onMoveBeyond?: (task: Task, direction: 'up' | 'down') => void;
  /** A drag owned by the parent instead of this list; drops then go to the parent, not to `onMove`. */
  drag?: ListDrag;
  /** `data-zone` of the rows, for the parent's drag. */
  zone?: string;
}

/** Open tasks as `TaskRow`s in an `AnimatedList`, so a completed task leaves with a short animation. */
export function TaskList({ tasks, rowProps, label, onMove, grouped = true, groupOf: groupOfProp, onMoveBeyond, drag: shared, zone }: TaskListProps) {
  const container = useRef<HTMLDivElement>(null);
  const [announcement, setAnnouncement] = useState('');
  const refocus = useRef<string | null>(null);
  const isPhone = useIsPhone();
  const longPress = useLongPressDrag(container, isPhone && Boolean(onMove));

  const groupOf = (task: Task) =>
    groupOfProp ? groupOfProp(task, tasks) : grouped ? tasks.filter((t) => t.isNextStep === task.isNextStep) : tasks;

  function move(task: Task, to: number) {
    const group = groupOf(task);
    const clamped = Math.max(0, Math.min(to, group.length - 1));
    onMove?.(task.id, clamped);
    setAnnouncement(`${task.title} moved to place ${clamped + 1} of ${group.length}`);
  }

  // The list's own drag: a target index within the dragged task's group.
  const own = useRowDrag<number>({
    container,
    resolve: (id, y, area) => {
      const task = tasks.find((t) => t.id === id);
      if (!task) return null;
      const members = new Set(groupOf(task).map((t) => t.id));
      return insertionIndex(
        area.rows.filter((r) => members.has(r.id)),
        id,
        y,
      );
    },
    onDrop: (id, target) => {
      const task = tasks.find((t) => t.id === id);
      if (task && groupOf(task).findIndex((t) => t.id === id) !== target) move(task, target);
    },
  });

  // After a keyboard move the row is re-rendered in its new place; give the handle its focus back.
  useEffect(() => {
    if (!refocus.current) return;
    const handle = container.current?.querySelector<HTMLElement>(`[data-task-id="${refocus.current}"] [data-handle]`);
    handle?.focus();
    refocus.current = null;
  }, [tasks]);

  if (!onMove) {
    return (
      <AnimatedList items={tasks} getKey={(task) => task.id} label={label} renderItem={(task) => <TaskRow task={task} {...rowProps?.(task)} />} />
    );
  }

  const ownMarker = (taskId: string): DropMarker => {
    if (!own.drag || own.drag.target === null || taskId === own.drag.id) return null;
    const dragged = tasks.find((t) => t.id === own.drag?.id);
    if (!dragged) return null;
    const others = groupOf(dragged).filter((t) => t.id !== dragged.id);
    if (others[own.drag.target]?.id === taskId) return 'before';
    return own.drag.target >= others.length && others[others.length - 1]?.id === taskId ? 'after' : null;
  };
  const dragging = shared ? shared.dragging : own.drag;
  const markerOf = shared ? shared.marker : ownMarker;
  const startDrag = shared ? shared.start : own.start;

  function onHandleKey(event: React.KeyboardEvent, task: Task) {
    if (!event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    event.stopPropagation();
    const group = groupOf(task);
    const from = group.findIndex((t) => t.id === task.id);
    const to = from + (event.key === 'ArrowUp' ? -1 : 1);
    if (to < 0 || to >= group.length) {
      onMoveBeyond?.(task, event.key === 'ArrowUp' ? 'up' : 'down');
      return;
    }
    refocus.current = task.id;
    move(task, to);
  }

  return (
    <div ref={container}>
      <AnimatedList
        items={tasks}
        getKey={(task) => task.id}
        label={label}
        renderItem={(task) => {
          const dragged = dragging?.id === task.id;
          const marker = markerOf(task.id);
          return (
            <div
              className={`${styles.sortable} ${dragged ? styles.dragging : ''} ${marker === 'before' ? styles.dropBefore : ''} ${marker === 'after' ? styles.dropAfter : ''}`}
              data-task-id={task.id}
              data-zone={zone}
              style={dragged ? { transform: `translateY(${dragging.dy}px)` } : undefined}
              {...(isPhone ? longPress(task.id, startDrag) : undefined)}
            >
              {!isPhone && (
                <button
                  type="button"
                  className={styles.handle}
                  data-handle
                  aria-label={`Move ${task.title}`}
                  aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
                  onPointerDown={(e) => startDrag(e, task.id)}
                  onKeyDown={(e) => onHandleKey(e, task)}
                >
                  <GripVertical aria-hidden="true" />
                </button>
              )}
              <div className={styles.sortableRow}>
                <TaskRow task={task} {...rowProps?.(task)} />
              </div>
            </div>
          );
        }}
      />
      <div className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  );
}
