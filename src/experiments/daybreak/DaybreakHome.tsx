import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { deadlineBadge } from '../../core/dates/deadline.ts';
import { useFormatDate } from '../../core/dates/useFormatDate.ts';
import { useLiveQuery } from '../../core/db/live.ts';
import { navigate } from '../../core/routing/useRoute.ts';
import { HomeScreen, type HomeParts } from '../../features/home/ui/HomeScreen.tsx';
import { useSettings } from '../../features/settings/data/settings.ts';
import { getTimerView } from '../../features/timer/data/timer-view.ts';
import { loadDayWork } from './data.ts';
import styles from './DaybreakHome.module.css';
import { DayRibbon } from './DayRibbon.tsx';
import { NowCard } from './NowCard.tsx';

/** Home as one day: the day line on top, "what now?" below it, the rest of the day beside it. */
export function DaybreakHome() {
  return <HomeScreen arrange={(parts) => <Day parts={parts} />} />;
}

function Day({ parts }: { parts: HomeParts }) {
  const { today } = parts;
  const { todo } = parts.data;
  const loaded = useLiveQuery(
    async (db) => {
      const [work, session] = await Promise.all([loadDayWork(db, today), getTimerView(db)]);
      return { work, session };
    },
    [today],
  );
  const session = loaded?.session ?? null;
  const nowTaskId = session ? session.timer.taskId : todo[0]?.task.id;

  // The task of the Now card keeps its place in To do, for dragging and the keyboard, but is marked there. The rows
  // belong to the shared list, so the mark is put on from here.
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    for (const row of list.current?.querySelectorAll<HTMLElement>('[data-task-id]') ?? [])
      row.toggleAttribute('data-now', row.dataset.taskId === nowTaskId);
  });

  return (
    <div className={styles.page}>
      {parts.header}
      {loaded && (
        <>
          <DayRibbon work={loaded.work} today={today} />
          <div data-ui="day-columns" className={styles.columns}>
            <div data-pane="now" className={styles.now}>
              <NowCard session={session} todo={todo} focus={parts.focus} />
            </div>
            <div ref={list} data-pane="todo" className={styles.todo}>
              {parts.todo}
            </div>
            <div data-pane="side" className={styles.side}>
              <div className={styles.habits}>{parts.habits}</div>
              <Projects projects={parts.data.projects} today={today} />
            </div>
            <div data-pane="note" className={styles.note}>{parts.note}</div>
            {parts.done && <div data-pane="done" className={styles.done}>{parts.done}</div>}
          </div>
        </>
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
    <section data-ui="projects" data-part="project-list" className={styles.projects}>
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
