import { Pencil } from 'lucide-react';
import { useState, type ComponentType, type CSSProperties } from 'react';
import { NotFound } from '../../../app/NotFound.tsx';
import { useServices } from '../../../app/services.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import type { ProjectStatus } from '../../../core/db/schema.ts';
import { navigate, useRoute } from '../../../core/routing/useRoute.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import { Chip } from '../../../core/ui/components/Chip.tsx';
import { DeadlineBadge } from '../../../core/ui/components/DeadlineBadge.tsx';
import { Menu } from '../../../core/ui/components/Menu.tsx';
import { Tile } from '../../../core/ui/components/Tile.tsx';
import { useIsPhone } from '../../../core/ui/useIsPhone.ts';
import { goalColor } from '../../../core/ui/colors.ts';
import { listAreas } from '../../areas/data/areas-repository.ts';
import { getGoal } from '../../goals/data/goals-repository.ts';
import { getProject, setProjectStatus, type ProjectView } from '../data/projects-repository.ts';
import { PhoneProjectScreen } from './PhoneProjectScreen.tsx';
import styles from './ProjectPage.module.css';
import { PROJECT_STATUS_LABELS } from './ProjectRow.tsx';
import { ProjectSheet } from './ProjectSheet.tsx';
import { ProjectHabitsSection, ProjectLogSection, ProjectNotesSection } from './ProjectExtraSections.tsx';
import { ProjectTasksSection } from './ProjectTasksSection.tsx';

export interface ProjectSectionProps {
  view: ProjectView;
}

// The sections below the description, in order.
const SECTIONS: ComponentType<ProjectSectionProps>[] = [ProjectTasksSection, ProjectHabitsSection, ProjectLogSection, ProjectNotesSection];

const STATUSES: ProjectStatus[] = ['active', 'paused', 'backlog', 'completed'];
const STATUS_TONE = {
  active: 'primary',
  backlog: 'neutral',
  paused: 'amber',
  completed: 'secondary',
} as const;

const clock = () => new Date();

export function ProjectPage() {
  const route = useRoute();
  const id = route.name === 'project' ? route.id : '';
  const { db } = useServices();
  const loaded = useLiveQuery(
    async (database) => {
      const view = await getProject(database, id);
      if (!view) return null;
      const [areas, goal] = await Promise.all([listAreas(database), view.project.goalId ? getGoal(database, view.project.goalId) : undefined]);
      return {
        view,
        area: areas.find((a) => a.id === view.project.areaId),
        goal,
      };
    },
    [id],
  );
  const [editing, setEditing] = useState(false);
  const isPhone = useIsPhone();

  if (loaded === undefined) return null;
  // The phone has no Plan: its way out is Home, the default.
  if (loaded === null) return <NotFound text="Project not found" {...(!isPhone && { destination: { name: 'plan' }, label: 'Go to Plan' })} />;

  const { view, area, goal } = loaded;
  const { project, deadline } = view;
  const statusMenu = (
    <Menu
      label="Status"
      trigger={(props) => (
        <Chip tone={STATUS_TONE[project.status]} {...props}>
          {PROJECT_STATUS_LABELS[project.status]}
        </Chip>
      )}
      items={STATUSES.filter((status) => status !== project.status).map((status) => ({
        label: PROJECT_STATUS_LABELS[status],
        onSelect: () => void setProjectStatus(db, clock, project.id, status),
      }))}
    />
  );

  if (isPhone) return <PhoneProjectScreen key={project.id} view={view} goalTitle={goal?.goal.title} status={statusMenu} />;

  return (
    <div className={styles.page}>
      <Tile
        as="article"
        data-morph={`project:${project.id}`}
        color={view.color}
        tinted
        title={
          <div className={styles.titles}>
            <h1 className={styles.heading}>{project.title}</h1>
            <div className={styles.meta}>
              {statusMenu}
              {area && <Chip color={area.color}>{area.name}</Chip>}
              {deadline && <DeadlineBadge deadline={deadline.date} inherited={deadline.inherited} />}
            </div>
          </div>
        }
        actions={
          <Button icon={<Pencil />} onClick={() => setEditing(true)}>
            Edit
          </Button>
        }
      >
        {project.description && <p className={styles.description}>{project.description}</p>}
        {goal && (
          <button
            type="button"
            className={styles.goalLink}
            data-morph={`goal:${goal.goal.id}`}
            style={
              {
                '--goal-color': goalColor(goal.goal, goal.index),
              } as CSSProperties
            }
            onClick={() => navigate({ name: 'goal', id: goal.goal.id })}
          >
            {goal.goal.title}
          </button>
        )}
      </Tile>
      <div className={styles.sections}>
        {SECTIONS.map((SectionComponent, i) => (
          <SectionComponent key={i} view={view} />
        ))}
      </div>
      {editing && <ProjectSheet project={project} onClose={() => setEditing(false)} />}
    </div>
  );
}
