import { ArrowUpRight, Pencil, Plus, X } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { daysUntil } from '../../core/dates/deadline.ts';
import { shortDate } from '../../core/dates/friendly.ts';
import { useToday } from '../../core/dates/today.ts';
import { navigate } from '../../core/routing/useRoute.ts';
import { Button, IconButton } from '../../core/ui/components/Button.tsx';
import { DeadlineBadge } from '../../core/ui/components/DeadlineBadge.tsx';
import { measureProgress, measureValueText } from '../../features/goals/domain/goals.ts';
import { GoalSheet } from '../../features/goals/ui/GoalSheet.tsx';
import { MeasureSheet } from '../../features/goals/ui/MeasureSheet.tsx';
import { ProjectSheet } from '../../features/projects/ui/ProjectSheet.tsx';
import { TaskList } from '../../features/tasks/ui/TaskRow.tsx';
import { TaskSheet } from '../../features/tasks/ui/TaskSheet.tsx';
import type { GoalItem, Item, ProjectItem } from './data.ts';
import { openPage } from './open-page.ts';
import { paceOf, paceText, toDay } from './roadmap.ts';
import styles from './Inspector.module.css';

interface InspectorProps {
  item: Item;
  /** The goal's projects. */
  projects: ProjectItem[];
  onSelect: (id: string) => void;
  onClose: () => void;
}

type Sheet = 'edit' | 'measure' | 'project' | 'task';

const rounded = (value: number) => Math.round(Math.min(1, Math.max(0, value)) * 100);
const percent = (value: number) => `${rounded(value)} %`;
const fill = (value: number) => ({ width: `${rounded(value)}%` });

/** The selected goal or project beside the roadmap. */
export function Inspector({ item, projects, onSelect, onClose }: InspectorProps) {
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const close = () => setSheet(null);

  return (
    <aside
      data-ui="inspector"
      className={styles.inspector}
      aria-label={item.title}
      style={{ '--c': item.color } as CSSProperties}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || (event.target as Element).closest('dialog, [role="menu"]')) return;
        event.preventDefault();
        onClose();
      }}
    >
      <div className={styles.head}>
        <h2>{item.title}</h2>
        <IconButton label="Close" tooltip="none" icon={<X />} onClick={onClose} />
      </div>
      <div className={styles.body}>
        {item.kind === 'goal' ? <GoalFacts item={item} onNewMeasure={() => setSheet('measure')} /> : <ProjectFacts item={item} onSelect={onSelect} />}
        <div data-part="actions" className={styles.actions}>
          <Button icon={<ArrowUpRight />} onClick={() => openPage(item)}>
            Open page
          </Button>
          <Button variant="ghost" icon={<Pencil />} onClick={() => setSheet('edit')}>
            Edit
          </Button>
        </div>

        {item.kind === 'goal' && (
          <section>
            <div className={styles.sectionHead}>
              <h3>Projects</h3>
              <IconButton label="New project" tooltip="none" icon={<Plus />} onClick={() => setSheet('project')} />
            </div>
            {projects.length === 0 && <p className={styles.none}>No projects yet</p>}
            {projects.map((project) => (
              <button key={project.id} type="button" data-part="project" className={styles.project} style={{ '--c': project.color } as CSSProperties} onClick={() => onSelect(project.id)}>
                <i aria-hidden="true" />
                <span>{project.title}</span>
                {project.view.deadline && <DeadlineBadge deadline={project.view.deadline.date} inherited={project.view.deadline.inherited} />}
              </button>
            ))}
          </section>
        )}
        <section>
          <div className={styles.sectionHead}>
            <h3>Open tasks</h3>
            <IconButton label="New task" tooltip="none" icon={<Plus />} onClick={() => setSheet('task')} />
          </div>
          {item.tasks.length === 0 ? (
            <p className={styles.none}>{item.kind === 'goal' ? 'None directly on this goal' : 'No open tasks'}</p>
          ) : (
            <div data-part="tasks" className={styles.tasks}>
              <TaskList tasks={item.tasks} label={`Open tasks of ${item.title}`} />
            </div>
          )}
        </section>
      </div>

      {sheet === 'edit' && item.kind === 'goal' && <GoalSheet goal={item.data.goal} index={item.data.index} onClose={close} />}
      {sheet === 'edit' && item.kind === 'project' && <ProjectSheet project={item.view.project} onClose={close} />}
      {sheet === 'measure' && <MeasureSheet goalId={item.id} onClose={close} />}
      {sheet === 'project' && <ProjectSheet goalId={item.id} onClose={close} />}
      {sheet === 'task' && <TaskSheet {...(item.kind === 'goal' ? { goalId: item.id } : { projectId: item.id })} onClose={close} />}
    </aside>
  );
}

function GoalFacts({ item, onNewMeasure }: { item: GoalItem; onNewMeasure: () => void }) {
  const today = useToday();
  const { goal, measures } = item.data;
  const pace = item.span && item.progress !== null ? paceOf(item.span, item.progress, toDay(today)) : null;
  const left = goal.endDate ? daysUntil(goal.endDate, today) : null;

  return (
    <>
      {pace && (
        <p data-part="pace" className={styles.pace} data-state={pace.state}>
          {paceText(pace)}
        </p>
      )}
      {goal.startDate && goal.endDate && (
        <p className={styles.facts}>
          {shortDate(goal.startDate, today)} – {shortDate(goal.endDate, today)}
          {left !== null && left >= 0 && ` · ${left === 0 ? 'ends today' : left === 1 ? '1 day left' : `${left} days left`}`}
        </p>
      )}
      {pace && item.progress !== null && (
        <dl className={styles.compare}>
          <dt>Progress</dt>
          <dd>
            <span className={styles.track}>
              <span style={fill(item.progress)} />
            </span>
            {percent(item.progress)}
          </dd>
          <dt>Time gone</dt>
          <dd>
            <span className={styles.track} data-time>
              <span style={fill(pace.elapsed)} />
            </span>
            {percent(pace.elapsed)}
          </dd>
        </dl>
      )}
      <section>
        <div className={styles.sectionHead}>
          <h3>Measures</h3>
          <IconButton label="New measure" tooltip="none" icon={<Plus />} onClick={onNewMeasure} />
        </div>
        {measures.length === 0 && <p className={styles.none}>Without a measure this goal shows no pace</p>}
        {measures.map((measure) => {
          const value = measureProgress(measure, measure.checkIns);
          return (
            <div key={measure.id} className={styles.measure}>
              <span>{measure.title}</span>
              <span className={styles.value}>{measureValueText(measure, measure.checkIns)}</span>
              <span className={styles.track} role="progressbar" aria-label={measure.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={rounded(value)}>
                <span style={fill(value)} />
              </span>
            </div>
          );
        })}
      </section>
    </>
  );
}

function ProjectFacts({ item, onSelect }: { item: ProjectItem; onSelect: (id: string) => void }) {
  const { project, deadline, goalTitle, goalStatus } = item.view;
  return (
    <>
      {deadline && (
        <p className={styles.deadline}>
          <DeadlineBadge deadline={deadline.date} inherited={deadline.inherited} />
          {deadline.inherited && <span>from the goal</span>}
        </p>
      )}
      {goalTitle && project.goalId && (
        <p className={styles.facts}>
          For{' '}
          <button
            type="button"
            className={styles.link}
            onClick={() => (goalStatus === 'active' ? onSelect(project.goalId as string) : navigate({ name: 'goal', id: project.goalId as string }))}
          >
            {goalTitle}
          </button>
        </p>
      )}
      {project.description && <p className={styles.description}>{project.description}</p>}
    </>
  );
}
