import { useState, type CSSProperties } from 'react';
import { deadlineBadge } from '../../../core/dates/deadline.ts';
import { useFormatDate } from '../../../core/dates/useFormatDate.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { navigate } from '../../../core/routing/useRoute.ts';
import type { HomeParts } from './home-parts.ts';
import { useSettings } from '../../settings/data/settings.ts';
import { loadDayWork } from '../../timeline/data/day-line-loader.ts';
import type { MinuteRange } from '../../timeline/domain/day-line.ts';
import { DayLine } from '../../timeline/ui/DayLine.tsx';
import { formatTime } from '../../../core/dates/parse.ts';
import { LogWorkSheet } from '../../work-log/ui/LogWorkSheet.tsx';
import styles from './DesktopHome.module.css';
import { NowCard } from './NowCard.tsx';

/** Home in the desktop layout as one day: the day line on top, "what now?" below it, the rest of the day beside it. */
export function DesktopHome({ parts }: { parts: HomeParts }) {
  const { today, session } = parts;
  const { todo, projects } = parts.data;
  const [marked, setMarked] = useState<MinuteRange | null>(null);
  const timeAt = (minutes: number) => formatTime(Math.floor(minutes / 60), minutes % 60);
  const work = useLiveQuery((db) => loadDayWork(db, today), [today]);

  return (
    <div className={styles.page}>
      {parts.header}
      {work && (
        <>
          <DayLine work={work} today={today} marked={marked} onMark={setMarked} />
          <div className={styles.columns}>
            <div className={styles.now}>
              <NowCard session={session} todo={todo} focus={parts.focus} />
            </div>
            <div className={styles.todo}>
              {parts.todo}
            </div>
            <div className={styles.side}>
              {parts.habits}
              <Projects projects={projects} today={today} />
            </div>
            <div className={styles.note}>{parts.note}</div>
            {parts.done && <div className={styles.done}>{parts.done}</div>}
          </div>
        </>
      )}
      {marked && (
        <LogWorkSheet time={{ day: today, start: timeAt(marked.from), end: timeAt(marked.to) }} onClose={() => setMarked(null)} />
      )}
    </div>
  );
}

/** The active projects as plain lines; their tasks are in To do and under it. */
function Projects({ projects, today }: { projects: HomeParts['data']['projects']; today: string }) {
  const { settings } = useSettings();
  const formatDate = useFormatDate();
  if (projects.length === 0) return null;
  return (
    <section className={styles.projects}>
      <h2>Active projects</h2>
      <ul>
        {projects.map(({ view, openCount }) => {
          const due = view.deadline && deadlineBadge(view.deadline.date, today, settings.leadDays, formatDate);
          return (
            <li key={view.project.id}>
              <button type="button" style={{ '--pc': view.color } as CSSProperties} onClick={() => navigate({ name: 'project', id: view.project.id })}>
                <span className={styles.projectTitle}>{view.project.title}</span>
                {(due || openCount > 0) && (
                  <span className={styles.projectMeta}>
                    {due && <span data-tone={due.tone}>{due.label}</span>}
                    {openCount > 0 && <span>{openCount} open</span>}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
