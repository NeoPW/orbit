import { Check } from 'lucide-react';
import { useMemo, useState, type CSSProperties, type SyntheticEvent } from 'react';
import { useNow } from '../../core/dates/today.ts';
import { navigate } from '../../core/routing/useRoute.ts';
import { useOpenTask } from '../../features/tasks/ui/TaskPopup.tsx';
import type { TimelineItem } from '../../features/timeline/data/timeline-loader.ts';
import { formatDuration } from '../../features/work-log/domain/work-log.ts';
import { useOpenEntryEditor } from '../../features/work-log/ui/EntryEditor.tsx';
import { useOpenWorkoutSummary } from '../../features/workouts/ui/WorkoutSummary.tsx';
import type { DayWork } from './data.ts';
import styles from './DayRibbon.module.css';
import { layoutRibbon } from './ribbon.ts';

const pad = (n: number) => String(n).padStart(2, '0');
const clockText = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

/** When it was and how long it took, for the tooltip and the accessible name. */
function when(item: TimelineItem): string {
  if (item.kind === 'marker') return clockText(item.start);
  if (item.running) return `Since ${clockText(item.start)}, running`;
  return `${clockText(item.start)}–${clockText(item.end)}, ${formatDuration(item.minutes)}`;
}

/** The day from left to right: logged work as blocks, habit checks as ticks, the running session and now. */
export function DayRibbon({ work, today }: { work: DayWork; today: string }) {
  const now = useNow(30_000);
  const openTask = useOpenTask();
  const openWorkout = useOpenWorkoutSummary();
  const openEntries = useOpenEntryEditor();
  const [tip, setTip] = useState<{ item: TimelineItem; left: number; width: number } | null>(null);
  const ribbon = useMemo(() => layoutRibbon(work.items, today, now), [work.items, today, now]);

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
  const empty = ribbon.blocks.length === 0 && ribbon.ticks.length === 0;

  return (
    <section data-ui="day-ribbon" className={styles.ribbon} aria-label="Today">
      <div data-part="plot" className={styles.plot} style={{ '--now': `${ribbon.now}%` } as CSSProperties}>
        <div data-part="elapsed" className={styles.elapsed} aria-hidden="true" />
        <div aria-hidden="true">
          {ribbon.hours.map(({ hour, left }) => (
            <div key={hour} data-part="hour" className={styles.hour} data-odd={hour % 2 === 1 || undefined} style={{ left: `${left}%` }}>
              <span>{pad(hour)}:00</span>
            </div>
          ))}
        </div>
        <div className={styles.axis} aria-hidden="true" />

        {ribbon.blocks.map(({ item, left, width, lane, lanes }) => (
          <button
            key={item.id}
            {...itemProps(item)}
            data-part="block"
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
        {ribbon.ticks.map(({ item, left }) => {
          const isHabit = item.entryIds.some((id) => work.habitEntryIds.has(id));
          return (
            <button
              key={item.id}
              {...itemProps(item)}
              data-part="tick"
              className={styles.tick}
              data-habit={isHabit || undefined}
              style={{ '--c': color(item), left: `${left}%` } as CSSProperties}
            >
              {isHabit && <Check aria-hidden="true" />}
            </button>
          );
        })}

        {empty && (
          <p className={styles.empty} data-side={ribbon.now > 50 ? 'before' : 'after'}>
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
