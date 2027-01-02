import { useMemo, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { addDays, useNow } from '../../core/dates/today.ts';
import { useLiveQuery } from '../../core/db/live.ts';
import { navigate } from '../../core/routing/useRoute.ts';
import type { HabitItem } from '../../features/home/data/home-queries.ts';
import { useOpenTask } from '../../features/tasks/ui/TaskPopup.tsx';
import { getTimer } from '../../features/timer/data/timer-repository.ts';
import { loadTimeline, type TimelineItem } from '../../features/timeline/data/timeline-loader.ts';
import { layoutDay, localRange } from '../../features/timeline/domain/day-timeline.ts';
import { formatDuration } from '../../features/work-log/domain/work-log.ts';
import { useOpenEntryEditor } from '../../features/work-log/ui/EntryEditor.tsx';
import { useOpenWorkoutSummary } from '../../features/workouts/ui/WorkoutSummary.tsx';
import { angleOf, arcSpan, bodyAngles, pointAt, ringsFor, segmentPath, spreadTimes, workedMinutes } from './dial.ts';
import styles from './DayDial.module.css';

/** Radii in the units of the 560 wide drawing. */
const HABIT_ORBIT = 264;
const HOUR_LABELS = 237;
const TICKS = { inner: 231, outer: 237 };
const MARKERS = 221;
const BAND = { inner: 164, outer: 212 };
const CORNER = 3;
/** Minutes between two dots, so that they do not cover each other. */
const MARKER_GAP = 14;

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const pad = (n: number) => String(n).padStart(2, '0');
const clockText = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

interface Detail {
  key: string;
  title: string;
  /** When, or the state of a habit. */
  when: string;
  project: string | null;
  note: string | null;
  color: string | null;
}

function detailOf(item: TimelineItem): Detail {
  return {
    key: item.id,
    title: item.label,
    when:
      item.kind === 'marker'
        ? clockText(item.start)
        : `${clockText(item.start)}–${item.running ? 'now' : clockText(item.end)}, ${formatDuration(item.minutes)}`,
    project: item.projectName !== item.label ? item.projectName : null,
    note: item.note.trim() !== '' && item.note !== item.label ? item.note : null,
    color: item.color,
  };
}

const habitDetail = (habit: HabitItem): Detail => ({
  key: habit.id,
  title: habit.title,
  when: habit.checked ? 'Habit, done today' : 'Habit, open today',
  project: habit.label,
  note: null,
  color: habit.projectColor,
});

const spoken = (d: Detail) => [d.title, d.when, d.project, d.note].filter(Boolean).join(', ');

export interface DayDialProps {
  /** Local date, `yyyy-mm-dd`. */
  today: string;
  habits: HabitItem[];
  onToggleHabit: (habit: HabitItem) => void;
  /** The focus panel, shown in the centre. */
  focus: ReactNode;
}

/** Today as a 24-hour dial: logged work on the rings, habits on the outer orbit, a hand for now and the focus in the centre. */
export function DayDial({ today, habits, onToggleHabit, focus }: DayDialProps) {
  const now = useNow(30000);
  const openTask = useOpenTask();
  const openWorkout = useOpenWorkoutSummary();
  const openEntries = useOpenEntryEditor();
  const [shown, setShown] = useState<string | null>(null);
  const data = useLiveQuery(
    async (db) => {
      // From yesterday, for work that runs past midnight into today; the layout keeps only today's part.
      const { from, to } = localRange(addDays(today, -1), addDays(today, 1));
      const [items, timer] = await Promise.all([loadTimeline(db, from, to), getTimer(db)]);
      return { items, session: timer ? (timer.pausedAt === null ? 'running' : 'paused') : null };
    },
    [today],
  );

  const placed = useMemo(() => {
    const items = (data?.items ?? []).map((item) => (item.running ? { ...item, end: now > item.start ? now : item.start } : item));
    return layoutDay(items, today);
  }, [data, now, today]);
  const blocks = placed.filter((p) => p.item.kind === 'block');
  const markers = placed.filter((p) => p.item.kind === 'marker');
  const markerTimes = spreadTimes(
    markers.map((p) => p.startMin),
    MARKER_GAP,
  );
  const rings = ringsFor(Math.max(0, ...blocks.map((p) => p.lanes)), BAND, 4);
  const orbit = bodyAngles(habits.length);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nowAngle = angleOf(nowMinutes);
  const worked = workedMinutes(blocks, today);

  const shownItem = placed.find((p) => p.item.id === shown)?.item;
  const shownHabit = habits.find((h) => h.id === shown);
  const detail = shownItem ? detailOf(shownItem) : shownHabit ? habitDetail(shownHabit) : null;

  /** As in the timeline: a workout opens its summary, logged work its editor, the running session what it is for. */
  function openItem({ target, entryIds }: TimelineItem) {
    if (target && 'workoutSessionId' in target) openWorkout(target.workoutSessionId);
    else if (entryIds.length > 0) openEntries(entryIds);
    else if (!target) return;
    else if ('taskId' in target) openTask(target.taskId);
    else if ('projectId' in target) navigate({ name: 'project', id: target.projectId });
    else navigate({ name: 'goal', id: target.goalId });
  }

  /** What makes a shape of the drawing a button that shows its detail in the centre. */
  function control(d: Detail, act: () => void) {
    const hide = () => setShown((current) => (current === d.key ? null : current));
    return {
      role: 'button',
      tabIndex: 0,
      style: d.color ? ({ '--c': d.color } as CSSProperties) : undefined,
      onClick: act,
      onKeyDown: (event: KeyboardEvent<SVGGElement>) => {
        if (event.key === 'Escape') event.currentTarget.blur();
        else if (event.key === 'Enter' || event.key === ' ') {
          if (!event.repeat) act();
        } else return;
        event.preventDefault();
      },
      onMouseEnter: () => setShown(d.key),
      onMouseLeave: hide,
      onFocus: () => setShown(d.key),
      onBlur: hide,
    };
  }

  return (
    <section className={styles.dial} aria-label="Today">
      <svg className={styles.drawing} viewBox="-280 -280 560 560" role="group" aria-label="Work and habits today">
        <g aria-hidden="true">
          <circle className={styles.orbit} r={HABIT_ORBIT} />
          {rings.map((ring) => (
            <circle key={ring.outer} className={styles.track} r={(ring.inner + ring.outer) / 2} strokeWidth={ring.outer - ring.inner} />
          ))}
          {HOURS.map((hour) => {
            const angle = angleOf(hour * 60);
            if (hour % 6 === 0) {
              const at = pointAt(angle, HOUR_LABELS);
              return (
                <text key={hour} className={styles.hour} x={at.x} y={at.y}>
                  {hour}
                </text>
              );
            }
            const a = pointAt(angle, TICKS.inner);
            const b = pointAt(angle, TICKS.outer);
            return <line key={hour} className={styles.tick} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
          })}
        </g>
        {blocks.map((p) => {
          const { from, to } = arcSpan(p);
          const ring = rings[p.lane];
          if (!ring) return null;
          const d = detailOf(p.item);
          return (
            <g
              key={p.item.id}
              className={`${styles.arc} ${p.item.running ? styles.running : ''}`}
              aria-label={p.item.running ? `${spoken(d)}, running` : spoken(d)}
              {...control(d, () => openItem(p.item))}
            >
              <path className={styles.ring} d={segmentPath(from, to, { inner: ring.inner - 3, outer: ring.outer + 3 })} />
              <path className={styles.segment} strokeWidth={CORNER * 2} d={segmentPath(from, to, ring, CORNER + 0.5)} />
            </g>
          );
        })}
        <g className={styles.now} role="img" aria-label={`Now, ${clockText(now)}`} transform={`rotate(${nowAngle})`}>
          <line y1={-(BAND.inner - 6)} y2={-(HABIT_ORBIT - 14)} />
          <circle cy={-(BAND.inner - 6)} r={4} />
        </g>
        {markers.map((p, i) => {
          const at = pointAt(angleOf(markerTimes[i] ?? p.startMin), MARKERS);
          const d = detailOf(p.item);
          return (
            <g key={p.item.id} className={styles.marker} aria-label={spoken(d)} {...control(d, () => openItem(p.item))}>
              <circle className={styles.target} cx={at.x} cy={at.y} r={8} />
              <circle className={styles.dot} cx={at.x} cy={at.y} r={4.5} />
            </g>
          );
        })}
        {habits.map((habit, i) => {
          const at = pointAt(orbit[i] ?? 0, HABIT_ORBIT);
          const d = habitDetail(habit);
          return (
            <g
              key={habit.id}
              className={`${styles.habit} ${habit.checked ? styles.done : ''}`}
              aria-label={[habit.title, habit.label].filter(Boolean).join(', ')}
              aria-pressed={habit.checked}
              {...control(d, () => onToggleHabit(habit))}
            >
              <circle className={styles.target} cx={at.x} cy={at.y} r={15} />
              <circle className={styles.body} cx={at.x} cy={at.y} r={9} />
            </g>
          );
        })}
      </svg>
      <div className={styles.centre}>
        <div className={`${styles.focus} ${detail ? styles.behind : ''}`} data-session={data?.session ?? 'none'}>
          {data && data.session === null && (
            <p className={styles.worked}>
              {worked > 0 ? (
                <>
                  <strong>{formatDuration(worked)}</strong> worked today
                </>
              ) : (
                'Nothing logged yet'
              )}
            </p>
          )}
          {focus}
        </div>
        {detail && (
          <div className={styles.detail} aria-hidden="true">
            <strong>{detail.title}</strong>
            <span>{detail.when}</span>
            {detail.project && (
              <span className={styles.project} style={detail.color ? ({ '--c': detail.color } as CSSProperties) : undefined}>
                {detail.project}
              </span>
            )}
            {detail.note && <span className={styles.note}>{detail.note}</span>}
          </div>
        )}
      </div>
    </section>
  );
}
