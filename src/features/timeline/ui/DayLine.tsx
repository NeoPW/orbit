import { Check } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type SyntheticEvent } from 'react';
import { useNow } from '../../../core/dates/today.ts';
import { navigate } from '../../../core/routing/useRoute.ts';
import { useOpenTask } from '../../tasks/ui/TaskPopup.tsx';
import type { TimelineItem } from '../data/timeline-loader.ts';
import { formatDuration } from '../../work-log/domain/work-log.ts';
import { useOpenEntryEditor } from '../../work-log/ui/EntryEditor.tsx';
import { useOpenWorkoutSummary } from '../../workouts/ui/WorkoutSummary.tsx';
import type { DayWork } from '../data/day-line-loader.ts';
import styles from './DayLine.module.css';
import { dragRange, layoutDayLine, type MinuteRange } from '../domain/day-line.ts';

const pad = (n: number) => String(n).padStart(2, '0');
const clockText = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;
/** The mouse moves this far before a press counts as dragging. */
const DRAG_PX = 4;

/** Minutes from midnight as `HH:mm`. */
const minuteText = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/** When it was and how long it took, for the tooltip and the accessible name. */
function when(item: TimelineItem): string {
  if (item.kind === 'marker') return clockText(item.start);
  if (item.running) return `Since ${clockText(item.start)}, running`;
  return `${clockText(item.start)}–${clockText(item.end)}, ${formatDuration(item.minutes)}`;
}

interface DayLineProps {
  work: DayWork;
  today: string;
  /** The range being logged: it stays marked while its form is open. */
  marked: MinuteRange | null;
  /** The user dragged over a free part of the line. */
  onMark: (range: MinuteRange) => void;
}

/**
 * The day from left to right: logged work as blocks, habit checks as ticks, the running session and now. Dragging
 * over a free part before now marks a range to log.
 */
export function DayLine({ work, today, marked, onMark }: DayLineProps) {
  const now = useNow(30_000);
  const openTask = useOpenTask();
  const openWorkout = useOpenWorkoutSummary();
  const openEntries = useOpenEntryEditor();
  const [tip, setTip] = useState<{ item: TimelineItem; left: number; width: number } | null>(null);
  const line = useMemo(() => layoutDayLine(work.items, today, now), [work.items, today, now]);

  const press = useRef<{ x: number; percent: number; moved: boolean } | null>(null);
  const [dragged, setDragged] = useState<MinuteRange | null>(null);
  const range = dragged ?? marked;
  const first = (line.hours[0]?.hour ?? 0) * 60;
  const span = (line.hours.at(-1)?.hour ?? 24) * 60 - first;

  function drop() {
    press.current = null;
    setDragged(null);
  }

  // Esc drops the range being dragged, and nothing else.
  const dragging = dragged !== null;
  useEffect(() => {
    if (!dragging) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      drop();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [dragging]);

  const percentAt = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return ((event.clientX - box.left) / box.width) * 100;
  };

  function rangeTo(event: PointerEvent<HTMLElement>): MinuteRange | null {
    if (!press.current) return null;
    const at = new Date();
    return dragRange(press.current.percent, percentAt(event), line.hours, at.getHours() * 60 + at.getMinutes());
  }

  const dragProps = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      // A finger scrolls the page; blocks and ticks open on a click.
      if (event.button !== 0 || event.pointerType === 'touch' || (event.target as Element).closest('button')) return;
      const percent = percentAt(event);
      if (percent > line.now) return;
      press.current = { x: event.clientX, percent, moved: false };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!press.current) return;
      if (Math.abs(event.clientX - press.current.x) >= DRAG_PX) press.current.moved = true;
      if (press.current.moved) setDragged(rangeTo(event));
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => {
      const result = press.current?.moved ? rangeTo(event) : null;
      drop();
      if (result) onMark(result);
    },
    onPointerCancel: drop,
  };

  // The same targets as in the day timeline: a workout opens its summary, logged work its entry, a running session its task.
  function open(item: TimelineItem) {
    const { target } = item;
    if (target && 'workoutSessionId' in target) openWorkout(target.workoutSessionId);
    else if (item.entryIds.length > 0) openEntries(item.entryIds);
    else if (target && 'taskId' in target) openTask(target.taskId);
    else if (target && 'projectId' in target) navigate({ name: 'project', id: target.projectId });
    else if (target && 'goalId' in target) navigate({ name: 'goal', id: target.goalId });
  }

  function itemProps(item: TimelineItem) {
    const show = (event: SyntheticEvent<HTMLElement>) => {
      const plot = event.currentTarget.parentElement?.getBoundingClientRect();
      const box = event.currentTarget.getBoundingClientRect();
      if (plot) setTip({ item, left: box.left + box.width / 2 - plot.left, width: plot.width });
    };
    const hide = () => setTip(null);
    return {
      type: 'button' as const,
      'aria-label': [item.label, when(item), item.note !== item.label && item.note].filter(Boolean).join(', '),
      onClick: () => {
        hide();
        open(item);
      },
      onMouseEnter: show,
      onMouseLeave: hide,
      onFocus: show,
      onBlur: hide,
    };
  }

  const color = (item: TimelineItem) => item.color ?? 'var(--color-text-muted)';
  const empty = line.blocks.length === 0 && line.ticks.length === 0;

  return (
    <section className={styles.line} aria-label="Today">
      <div className={styles.plot} style={{ '--now': `${line.now}%` } as CSSProperties} {...dragProps}>
        <div className={styles.elapsed} aria-hidden="true" />
        <div aria-hidden="true">
          {line.hours.map(({ hour, left }) => (
            <div key={hour} className={styles.hour} data-odd={hour % 2 === 1 || undefined} style={{ left: `${left}%` }}>
              <span>{pad(hour)}:00</span>
            </div>
          ))}
        </div>
        <div className={styles.axis} aria-hidden="true" />

        {line.blocks.map(({ item, left, width, lane, lanes }) => (
          <button
            key={item.id}
            {...itemProps(item)}
            className={styles.block}
            data-running={item.running || undefined}
            data-shared={lanes > 1 || undefined}
            style={
              {
                '--c': color(item),
                '--lane': lane,
                '--lanes': lanes,
                '--lines': lanes === 1 ? 4 : lanes === 2 ? 2 : 1,
                left: `${left}%`,
                width: `${width}%`,
              } as CSSProperties
            }
          >
            <span className={styles.blockLabel} data-hidden={lanes > 4 || undefined}>
              {item.label}
            </span>
          </button>
        ))}
        {line.ticks.map(({ item, left }) => {
          const isHabit = item.entryIds.some((id) => work.habitEntryIds.has(id));
          return (
            <button
              key={item.id}
              {...itemProps(item)}
              className={styles.tick}
              data-habit={isHabit || undefined}
              style={{ '--c': color(item), left: `${left}%` } as CSSProperties}
            >
              {isHabit && <Check aria-hidden="true" />}
            </button>
          );
        })}

        {range && (
          <div
            className={styles.range}
            style={{ left: `${((range.from - first) / span) * 100}%`, width: `${((range.to - range.from) / span) * 100}%` }}
          >
            <span className={styles.rangeLabel}>
              {minuteText(range.from)}–{minuteText(range.to)} · {formatDuration(range.to - range.from)}
            </span>
          </div>
        )}

        {empty && !range && (
          <p className={styles.empty} data-side={line.now > 50 ? 'before' : 'after'}>
            Nothing logged yet
          </p>
        )}
        <div className={styles.now} aria-hidden="true" />
        <span className={styles.nowLabel} role="img" aria-label={`Now, ${clockText(now)}`}>
          {clockText(now)}
        </span>

        {tip && (
          <div role="tooltip" className={styles.tip} style={{ left: Math.min(Math.max(tip.left, 110), tip.width - 110) }}>
            <strong>{tip.item.label}</strong>
            {tip.item.projectName && tip.item.projectName !== tip.item.label && <span>{tip.item.projectName}</span>}
            <span>{when(tip.item)}</span>
            {tip.item.note && tip.item.note !== tip.item.label && <span>{tip.item.note}</span>}
          </div>
        )}
      </div>
    </section>
  );
}
