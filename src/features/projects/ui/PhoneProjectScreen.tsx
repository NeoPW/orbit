import { EllipsisVertical, Pencil, RotateCcw } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useServices } from '../../../app/services.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { IconButton } from '../../../core/ui/components/Button.tsx';
import { DeadlineBadge } from '../../../core/ui/components/DeadlineBadge.tsx';
import { Menu } from '../../../core/ui/components/Menu.tsx';
import { Tile } from '../../../core/ui/components/Tile.tsx';
import { TopBar } from '../../../core/ui/components/TopBar.tsx';
import { HOME } from '../../../core/routing/routes.ts';
import { listOpenTasksOfProject, resetTaskOrder } from '../../tasks/data/tasks-repository.ts';
import { hasManualOrder } from '../../tasks/domain/tasks.ts';
import type { ProjectView } from '../data/projects-repository.ts';
import styles from './PhoneProjectScreen.module.css';
import { ProjectSheet } from './ProjectSheet.tsx';
import { ProjectTasksSection } from './ProjectTasksSection.tsx';

const clock = () => new Date();

export interface PhoneProjectScreenProps {
  view: ProjectView;
  /** The goal the project serves; shown as text, the goal page is a desktop screen. */
  goalTitle?: string;
  /** The status chip with its menu. */
  status: ReactNode;
}

/** A project on the phone: what it is, and its open tasks. */
export function PhoneProjectScreen({ view, goalTitle, status }: PhoneProjectScreenProps) {
  const { project, deadline } = view;
  const { db } = useServices();
  const tasks = useLiveQuery((database) => listOpenTasksOfProject(database, project.id), [project.id]);
  const [editing, setEditing] = useState(false);

  return (
    <div className={styles.screen}>
      <TopBar
        fallback={HOME}
        actions={
          <Menu
            label="Project actions"
            trigger={(props) => <IconButton label="Project actions" tooltip="none" icon={<EllipsisVertical />} {...props} />}
            items={[
              { label: 'Edit', icon: <Pencil />, onSelect: () => setEditing(true) },
              ...(tasks && hasManualOrder(tasks)
                ? [{ label: 'Reset order', icon: <RotateCcw />, onSelect: () => void resetTaskOrder(db, clock, project.id) }]
                : []),
            ]}
          />
        }
      />
      <Tile
        as="article"
        color={view.color}
        tinted
        title={
          <div className={styles.titles}>
            <h1 className={styles.heading}>{project.title}</h1>
            <div className={styles.meta}>
              {status}
              {deadline && <DeadlineBadge deadline={deadline.date} inherited={deadline.inherited} />}
            </div>
            {goalTitle && (
              <p className={styles.goal}>
                <span className="visually-hidden">Goal: </span>
                {goalTitle}
              </p>
            )}
          </div>
        }
      >
        {project.description && <Description text={project.description} />}
      </Tile>
      <ProjectTasksSection view={view} onPhone />
      {editing && <ProjectSheet project={project} onClose={() => setEditing(false)} />}
    </div>
  );
}

/** Cut off after a few lines, with "More" when there is more to read. */
function Description({ text }: { text: string }) {
  const paragraph = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [cut, setCut] = useState(false);

  useLayoutEffect(() => {
    const element = paragraph.current;
    if (element && !expanded) setCut(element.scrollHeight > element.clientHeight + 1);
  }, [text, expanded]);

  return (
    <div>
      <p ref={paragraph} className={`${styles.description} ${expanded ? '' : styles.collapsed}`}>
        {text}
      </p>
      {(cut || expanded) && (
        <button type="button" className={styles.more} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Less' : 'More'}
        </button>
      )}
    </div>
  );
}
