import { Plus } from 'lucide-react';
import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import { deadlineBadge } from '../../core/dates/deadline.ts';
import { shortDate } from '../../core/dates/friendly.ts';
import { useToday } from '../../core/dates/today.ts';
import { Button } from '../../core/ui/components/Button.tsx';
import { useSettings } from '../../features/settings/data/settings.ts';
import type { Task } from '../../features/tasks/data/tasks-repository.ts';
import { useOpenTask } from '../../features/tasks/ui/TaskPopup.tsx';
import type { GoalItem, Item, ProjectItem, RoadmapData } from './data.ts';
import { openPage } from './open-page.ts';
import { axisParts, clipBar, clusterMarks, dueByPart, fromDay, packLanes, paceOf, paceText, pxPerDay, showsDay, timelineSpan, toDay, type Span, type Zoom } from './roadmap.ts';
import styles from './Timeline.module.css';

export interface TimelineHandle {
  showToday: () => void;
  /** Half a screen earlier (-1) or later (1). */
  pan: (direction: 1 | -1) => void;
  /** Focuses a row, or the one that was focused last. */
  focus: (id?: string) => void;
}

interface TimelineProps {
  ref?: Ref<TimelineHandle>;
  data: RoadmapData;
  zoom: Zoom;
  selected: string | null;
  onSelect: (id: string) => void;
  onDeselect: () => void;
  onNewGoal: () => void;
}

/** Where today stands when the roadmap opens, as a share of the width: more room ahead than behind. */
const TODAY_AT = 0.4;
const OTHER_ROW = 'other-tasks';

/** The day that keeps its place on the screen while zooming, kept to come back to the same place. */
let anchor: { day: number; at: number } | null = null;

function keepAnchor(day: number, at: number): void {
  anchor = { day, at };
}

interface Tip {
  text: string;
  x: number;
  y: number;
}

const behavior = (): ScrollBehavior => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

/** The calendar with a lane per goal. Lane labels stay at the left and the axis at the top while it scrolls. */
export function Timeline({ ref, data, zoom, selected, onSelect, onDeselect, onNewGoal }: TimelineProps) {
  const todayDate = useToday();
  const today = toDay(todayDate);
  const { settings } = useSettings();
  const openTask = useOpenTask();
  const scroller = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const [current, setCurrent] = useState<string | null>(selected);
  const [tip, setTip] = useState<Tip | null>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);

  const labelWidth = width < 900 ? 212 : 256;
  const trackWidth = Math.max(width - labelWidth, 1);
  const px = pxPerDay(zoom, trackWidth);

  const items = data.lanes.flatMap((lane): Item[] => (lane.goal ? [lane.goal, ...lane.projects] : lane.projects));
  const allTasks = [...items.flatMap((item) => item.tasks.map((task) => ({ task, color: item.color }))), ...data.otherTasks.map((t) => ({ task: t.task, color: 'var(--color-text-muted)' }))];
  const due = [
    ...items.flatMap((item) => {
      if (!item.span || (item.kind === 'project' && item.view.deadline?.inherited)) return [];
      return [{ id: item.id, title: item.title, day: item.span.end - 1, color: item.color }];
    }),
    ...allTasks.flatMap(({ task, color }) => (task.dueDate ? [{ id: task.id, title: task.title, day: toDay(task.dueDate), color }] : [])),
  ];
  const span = timelineSpan([...items.flatMap((i) => (i.span ? [i.span.start, i.span.end] : [])), ...due.map((d) => d.day)], today);
  const x = (day: number) => (day - span.start) * px;
  const firstRow = items[0]?.id ?? OTHER_ROW;
  const tabRow = current === OTHER_ROW || items.some((i) => i.id === current) ? current : firstRow;

  // The width of the workspace, so opening the inspector does not change the scale.
  useEffect(() => {
    const element = scroller.current?.closest('[data-workspace]');
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const visibleTrack = () => (scroller.current?.clientWidth ?? 0) - labelWidth;

  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element || width === 0) return;
    const { day, at } = anchor ?? { day: today + 0.5, at: trackWidth * TODAY_AT };
    element.scrollLeft = (day - span.start) * px - at;
    setPage(Math.floor(element.scrollLeft / trackWidth));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the scale or the start of the calendar changes
  }, [px, span.start, width === 0]);

  function onScroll() {
    const element = scroller.current;
    if (!element || width === 0) return;
    const view = visibleTrack();
    const todayAt = x(today + 0.5) - element.scrollLeft;
    const at = todayAt > 0 && todayAt < view ? todayAt : view / 2;
    keepAnchor(span.start + (element.scrollLeft + at) / px, at);
    setPage(Math.floor(element.scrollLeft / trackWidth));
    if (tip) setTip(null);
  }

  const scrollToDay = (day: number, share: number) => scroller.current?.scrollTo({ left: x(day) - visibleTrack() * share, behavior: behavior() });

  // A selected item whose bar is out of sight comes into view.
  const selectedSpan = items.find((i) => i.id === selected)?.span;
  useEffect(() => {
    const element = scroller.current;
    if (!element || !selectedSpan || width === 0) return;
    const view = visibleTrack();
    if (x(selectedSpan.end) < element.scrollLeft + 8) scrollToDay(selectedSpan.end, 0.3);
    else if (x(selectedSpan.start) > element.scrollLeft + view - 8) scrollToDay(selectedSpan.start, 0.5);
    else if (x(today + 0.5) - element.scrollLeft > view * 0.7 && x(today + 0.5) - element.scrollLeft < trackWidth) {
      // The inspector took the days ahead.
      scrollToDay(today + 0.5, TODAY_AT);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another item is selected
  }, [selected]);

  function focusRow(row: Element | null | undefined, stop = 0) {
    const target = row?.querySelectorAll<HTMLElement>('[data-stop]')[stop];
    const element = scroller.current;
    if (!target || !element) return;
    target.focus({ preventScroll: true });
    const left = element.scrollLeft;
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    // A label always stands at the left, so only its height matters.
    if (target.hasAttribute('data-label')) element.scrollLeft = left;
  }

  useImperativeHandle(ref, () => ({
    showToday: () => scrollToDay(today + 0.5, TODAY_AT),
    pan: (direction) => scroller.current?.scrollBy({ left: direction * visibleTrack() * 0.5, behavior: behavior() }),
    focus: (id) => focusRow(scroller.current?.querySelector(`[data-row="${id ?? tabRow}"]`)),
  }));

  function onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || !(event.target instanceof HTMLElement)) return;
    const row = event.target.closest('[data-row]');
    if (!row || !scroller.current) return;
    const rows = [...scroller.current.querySelectorAll('[data-row]')];
    const at = rows.indexOf(row);
    const stops = [...row.querySelectorAll('[data-stop]')];
    const stop = stops.indexOf(event.target);
    const item = items.find((i) => i.id === row.getAttribute('data-row'));
    if (event.key === 'ArrowDown') focusRow(rows[at + 1]);
    else if (event.key === 'ArrowUp') focusRow(rows[at - 1]);
    else if (event.key === 'Home') focusRow(rows[0]);
    else if (event.key === 'End') focusRow(rows[rows.length - 1]);
    else if (event.key === 'ArrowRight' && stop >= 0) focusRow(row, Math.min(stop + 1, stops.length - 1));
    else if (event.key === 'ArrowLeft' && stop >= 0) focusRow(row, Math.max(stop - 1, 0));
    else if (event.key === 'Escape' && selected) onDeselect();
    else if (event.key === 'Enter' && stop === 0 && item) openPage(item);
    else return;
    event.preventDefault();
  }

  function onFocus(event: FocusEvent) {
    const id = event.target.closest('[data-row]')?.getAttribute('data-row');
    if (!id) return;
    setCurrent(id);
    // With the inspector open, it follows the keyboard.
    if (selected && id !== selected && id !== OTHER_ROW && event.target.matches(':focus-visible')) onSelect(id);
  }

  // Dragging the calendar moves it; touch and trackpads scroll by themselves.
  function onPointerDown(event: PointerEvent) {
    const element = scroller.current;
    drag.current = null;
    if (!element || event.button !== 0 || event.pointerType !== 'mouse' || (event.target as Element).closest('[data-label]')) return;
    // Not on the scrollbars.
    const box = element.getBoundingClientRect();
    if (event.clientX - box.left > element.clientWidth || event.clientY - box.top > element.clientHeight) return;
    drag.current = { x: event.clientX, y: event.clientY, left: element.scrollLeft, top: element.scrollTop, moved: false };
  }

  function onPointerMove(event: PointerEvent) {
    const from = drag.current;
    const element = scroller.current;
    if (!from || !element || event.buttons !== 1) return;
    if (!from.moved) {
      if (Math.hypot(event.clientX - from.x, event.clientY - from.y) < 5) return;
      from.moved = true;
      element.setPointerCapture(event.pointerId);
      element.dataset.dragging = '';
    }
    element.scrollLeft = from.left - (event.clientX - from.x);
    element.scrollTop = from.top - (event.clientY - from.y);
  }

  const onPointerEnd = () => delete scroller.current?.dataset.dragging;

  function onClickCapture(event: MouseEvent) {
    if (!drag.current?.moved) return;
    drag.current = null;
    event.stopPropagation();
  }

  const tipProps = (text: string) => {
    const show = (event: { currentTarget: Element }) => {
      const box = event.currentTarget.getBoundingClientRect();
      setTip({ text, x: Math.min(Math.max(box.left + box.width / 2, 140), window.innerWidth - 140), y: box.top });
    };
    return { onPointerEnter: show, onPointerLeave: () => setTip(null), onFocus: show, onBlur: () => setTip(null) };
  };

  /** Left and width of the part of a bar that is on the calendar. */
  const box = (bar: Span): CSSProperties | null => {
    const part = clipBar(bar, span);
    return part && { left: x(part.start), width: (part.end - part.start) * px };
  };

  const dateTone = (date: string) => deadlineBadge(date, todayDate, settings.leadDays).tone;
  const taskTip = (task: Task) => `${task.title} · ${shortDate(task.dueDate as string, todayDate)}`;

  function ticks(item: Item) {
    const marks = item.tasks.flatMap((task) => (task.dueDate ? [{ task, x: x(toDay(task.dueDate) + 0.5) }] : []));
    return clusterMarks(marks, 14).map(({ x: left, items: group }) => {
      const [first] = group;
      if (!first) return null;
      const text = group.map(({ task }) => taskTip(task)).join('\n');
      return (
        <button
          key={first.task.id}
          type="button"
          tabIndex={-1}
          data-stop
          data-part="tick" className={styles.tick}
          data-overdue={group.some(({ task }) => toDay(task.dueDate as string) < today) || undefined}
          style={{ left }}
          aria-label={group.length === 1 ? `Task ${text}` : `${group.length} tasks: ${text}`}
          onClick={() => (group.length === 1 ? openTask(first.task.id) : onSelect(item.id))}
          {...tipProps(text)}
        >
          <span>{group.length > 1 && group.length}</span>
        </button>
      );
    });
  }

  function row(item: Item, label: ReactNode, bars: ReactNode) {
    return (
      <li key={item.id} className={styles.row} data-row={item.id} data-kind={item.kind} data-selected={item.id === selected || undefined} style={{ '--c': item.color } as CSSProperties}>
        <button
          type="button"
          data-stop
          data-label
          tabIndex={item.id === tabRow ? 0 : -1}
          className={styles.label}
          aria-pressed={item.id === selected}
          title={item.title}
          onClick={() => onSelect(item.id)}
        >
          {label}
        </button>
        <div className={styles.track}>
          {bars}
          {ticks(item)}
        </div>
      </li>
    );
  }

  const endLabel = (date: string) => (
    <span data-ui="due" className={styles.end} data-tone={dateTone(date)}>
      {shortDate(date, todayDate)}
    </span>
  );

  function goalRow(goal: GoalItem) {
    const pace = goal.span && goal.progress !== null ? paceOf(goal.span, goal.progress, today) : null;
    const { startDate, endDate } = goal.data.goal;
    const bar = goal.span && box(goal.span);
    const fill = goal.span && pace && box({ start: goal.span.start, end: pace.reached });
    const gap = pace && (pace.state === 'behind' || pace.state === 'over') && box({ start: pace.reached, end: pace.expected });
    return row(
      goal,
      <>
        <strong>{goal.title}</strong>
        <span className={styles.status}>
          {pace && goal.progress !== null ? (
            <span data-state={pace.state}>
              {Math.round(goal.progress * 100)} % · {paceText(pace)}
            </span>
          ) : (
            <span>{goal.span ? 'No measures' : 'No dates'}</span>
          )}
          {endDate && endLabel(endDate)}
        </span>
      </>,
      bar && startDate && endDate && (
        <>
          <div
            data-ui="goal-bar"
            data-part="goal-bar" className={styles.goalBar}
            style={bar}
            onClick={() => onSelect(goal.id)}
            {...tipProps(`${goal.title}\n${shortDate(startDate, todayDate)} – ${shortDate(endDate, todayDate)}${pace ? `\n${paceText(pace)}` : ''}`)}
          />
          {fill && <div data-ui="goal-fill" data-part="goal-fill" className={styles.fill} style={fill} />}
          {gap && <div data-ui="goal-gap" data-part="goal-gap" className={styles.gap} style={gap} />}
          {pace && pace.state !== 'done' && pace.state !== 'not-started' && <div data-ui="goal-today" data-part="goal-elapsed" className={styles.elapsed} style={{ left: x(pace.expected) }} />}
        </>
      ),
    );
  }

  function projectRow(project: ProjectItem) {
    const { deadline } = project.view;
    const bar = project.span && box(project.span);
    const late = project.span && project.span.end <= today && box({ start: project.span.end, end: today + 0.5 });
    return row(
      project,
      <>
        <i aria-hidden="true" />
        <span className={styles.name}>{project.title}</span>
        {deadline && endLabel(deadline.date)}
      </>,
      bar && project.span && deadline && (
        <>
          <div
            data-bar="project"
            data-part="project-bar" className={styles.projectBar}
            data-inherited={deadline.inherited || undefined}
            style={bar}
            onClick={() => onSelect(project.id)}
            {...tipProps(`${project.title}\n${deadline.inherited ? 'Ends with its goal, ' : 'Due '}${shortDate(deadline.date, todayDate)}`)}
          />
          {late && <div data-part="late" className={styles.late} style={late} />}
        </>
      ),
    );
  }

  // The axis is only drawn around what is visible.
  const shown: Span = {
    start: Math.max(span.start, Math.floor(span.start + ((page - 1) * trackWidth) / px)),
    end: Math.min(span.end, Math.ceil(span.start + ((page + 3) * trackWidth) / px)),
  };
  const axis = axisParts(zoom, shown);
  const dueParts = dueByPart(zoom === 'year' && px * 7 >= 18 ? axisParts('quarter', shown).minor : axis.minor, due);

  const others = data.otherTasks.map(({ task }) => {
    const left = x(toDay(task.dueDate as string) + 0.5);
    return { task, left, width: Math.min(260, 40 + task.title.length * 7.5) };
  });
  const lines = packLanes(others.map((o) => ({ start: o.left, end: o.left + o.width })));

  return (
    <div
      ref={scroller}
      data-ui="timeline"
      className={styles.scroller}
      style={{ '--label': `${labelWidth}px` } as CSSProperties}
      onScroll={onScroll}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClickCapture={onClickCapture}
    >
      {width > 0 && (
        <div className={styles.canvas} style={{ width: labelWidth + (span.end - span.start) * px }}>
          <div data-ui="timeline-rail" data-part="rail" className={styles.rail} aria-hidden="true">
            <div />
          </div>
          <div data-ui="timeline-grid" data-part="grid" className={styles.grid} aria-hidden="true">
            {(zoom === 'month' ? axis.minor.filter((part) => part.strong) : axis.minor).map((part) => (
              <div key={part.start} style={{ left: x(part.start) }} />
            ))}
            {axis.major.map((part) => (
              <div key={`major-${part.start}`} data-strong style={{ left: x(part.start) }} />
            ))}
          </div>
          <div data-part="today" className={styles.today} style={{ left: labelWidth + x(today + 0.5) }} aria-hidden="true" />

          <div data-ui="timeline-axis" data-part="axis" className={styles.axis} aria-hidden="true">
            <div data-ui="timeline-rail" data-part="corner" className={styles.corner}>
              <span>Due</span>
            </div>
            <div data-part="major" className={styles.major}>
              {axis.major.map((part) => (
                <div key={part.start} style={{ left: x(part.start), width: (part.end - part.start) * px }}>
                  <span>{part.label}</span>
                </div>
              ))}
            </div>
            <div className={styles.minor} data-zoom={zoom}>
              {axis.minor.map((part) => (
                <span
                  key={part.start}
                  data-today={(today >= part.start && today < part.end) || undefined}
                  data-strong={part.strong || undefined}
                  style={{ left: x(part.start), width: (part.end - part.start) * px }}
                >
                  {(zoom !== 'month' || part.start === today || showsDay(part.start, px)) && part.label}
                </span>
              ))}
            </div>
            <div className={styles.due}>
              {dueParts.map((part) => {
                const partWidth = (part.end - part.start) * px;
                const text = part.items.map((d) => `${d.title} · ${shortDate(fromDay(d.day), todayDate)}`).join('\n');
                return (
                  <div key={part.start} style={{ left: x(part.start), width: partWidth }} {...tipProps(text)}>
                    {part.items.length * 9 <= partWidth ? (
                      part.items.map((d) => <i key={d.id} style={{ background: d.color }} />)
                    ) : (
                      <b>{part.items.length}</b>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {!data.lanes.some((lane) => lane.goal) && (
            <div className={styles.noGoals}>
              <p>No active goals</p>
              <Button icon={<Plus />} onClick={onNewGoal}>
                New goal
              </Button>
            </div>
          )}
          {data.lanes.map((lane) => (
            <ul key={lane.goal?.id ?? 'none'} data-part="lane" className={styles.lane} aria-label={lane.goal?.title ?? 'Projects without a goal'}>
              {lane.goal ? (
                goalRow(lane.goal)
              ) : (
                <li data-ui="lane-title" data-part="lane-title" className={styles.laneTitle}>
                  <span>Without a goal</span>
                </li>
              )}
              {lane.projects.map(projectRow)}
            </ul>
          ))}
          {others.length > 0 && (
            <div data-part="lane" className={styles.lane} data-row={OTHER_ROW} role="group" aria-label="Other tasks">
              <div data-ui="lane-title" data-part="lane-title" className={styles.laneTitle}>
                <span>Other tasks</span>
              </div>
              <div className={styles.track} style={{ height: (Math.max(...lines) + 1) * 28 }}>
                {others.map(({ task, left, width: max }, i) => (
                  <button
                    key={task.id}
                    type="button"
                    data-stop
                    tabIndex={tabRow === OTHER_ROW && i === 0 ? 0 : -1}
                    data-part="other-task" className={styles.otherTask}
                    data-overdue={toDay(task.dueDate as string) < today || undefined}
                    style={{ left, top: (lines[i] ?? 0) * 28, maxWidth: max }}
                    aria-label={`Task ${taskTip(task)}`}
                    onClick={() => openTask(task.id)}
                    {...tipProps(taskTip(task))}
                  >
                    <i aria-hidden="true" />
                    <span>{task.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {tip &&
        createPortal(
          <div className={styles.tip} style={{ left: tip.x, top: tip.y }} aria-hidden="true">
            {tip.text}
          </div>,
          document.body,
        )}
    </div>
  );
}
