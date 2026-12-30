import { ArrowRight, Check, ChevronRight, EllipsisVertical, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { NotFound } from '../../../app/NotFound.tsx';
import { useServices } from '../../../app/services.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { useFormatDate } from '../../../core/dates/useFormatDate.ts';
import { HOME, pathOf } from '../../../core/routing/routes.ts';
import { goBack, navigate } from '../../../core/routing/useRoute.ts';
import { Button, IconButton } from '../../../core/ui/components/Button.tsx';
import { Chip } from '../../../core/ui/components/Chip.tsx';
import { ConfirmDialog } from '../../../core/ui/components/ConfirmDialog.tsx';
import { DeadlineBadge } from '../../../core/ui/components/DeadlineBadge.tsx';
import { Menu, type MenuItem } from '../../../core/ui/components/Menu.tsx';
import { Tile } from '../../../core/ui/components/Tile.tsx';
import { TopBar } from '../../../core/ui/components/TopBar.tsx';
import { useMessages } from '../../../core/ui/messages/MessageProvider.tsx';
import { StartFocusButton } from '../../timer/ui/StartFocusButton.tsx';
import { LogSection } from '../../work-log/ui/LogSection.tsx';
import { deleteTask, getTask, reopenTask, setNextStep } from '../data/tasks-repository.ts';
import styles from './PhoneTaskScreen.module.css';
import { TaskSheet } from './TaskSheet.tsx';
import { useCompleteTask } from './useCompleteTask.ts';

const clock = () => new Date();

/** A task on the phone: one screen with its actions in the top bar's menu and in a bar at the bottom. */
export function PhoneTaskScreen({ id }: { id: string }) {
  const { db } = useServices();
  const formatDate = useFormatDate();
  const messages = useMessages();
  const complete = useCompleteTask();
  const loaded = useLiveQuery(async (database) => (await getTask(database, id)) ?? null, [id]);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  // Keeps "Task not found" from flashing between deleting here and leaving the screen.
  const [deleting, setDeleting] = useState(false);

  if (loaded === undefined) return null;
  if (loaded === null) {
    if (deleting) return null;
    return (
      <div className={styles.screen}>
        <TopBar fallback={HOME} />
        <NotFound text="Task not found" />
      </div>
    );
  }

  const { task, projectTitle, projectColor, goalTitle } = loaded;
  const open = task.status === 'open';

  function afterDelete() {
    goBack(HOME);
    messages.show({ text: 'Task deleted' });
  }

  async function completeAndLeave() {
    // Not when the next-step prompt was cancelled, or the screen was already left meanwhile.
    if ((await complete(task)) && window.location.pathname === pathOf({ name: 'task', id })) goBack(HOME);
  }

  const items: MenuItem[] = [{ label: 'Edit', icon: <Pencil />, onSelect: () => setEditing(true) }];
  if (open && task.projectId) {
    items.push({
      label: task.isNextStep ? 'Remove from next steps' : 'Mark as next step',
      icon: <ArrowRight />,
      onSelect: () => void setNextStep(db, clock, task.id, !task.isNextStep),
    });
  }
  items.push({ label: 'Delete', icon: <Trash2 />, danger: true, onSelect: () => setConfirming(true) });

  const hasProject = Boolean(task.projectId && projectTitle && projectColor);
  const hasChips = hasProject || !open || task.isNextStep || Boolean(task.dueDate);

  return (
    <div className={styles.screen}>
      <TopBar
        fallback={HOME}
        actions={
          <Menu
            label="Task actions"
            items={items}
            trigger={(props) => <IconButton label="Task actions" tooltip="none" icon={<EllipsisVertical />} {...props} />}
          />
        }
      />
      <div className={styles.heading}>
        <h1>{task.title}</h1>
        {hasChips && (
          <div className={styles.chips}>
            {hasProject && <Chip projectColor={projectColor!}>{projectTitle}</Chip>}
            {!open && <Chip tone="secondary">Done</Chip>}
            {task.isNextStep && (
              <Chip tone="primary" icon={<ArrowRight aria-hidden="true" />}>
                Next step
              </Chip>
            )}
            {open && task.dueDate && <DeadlineBadge deadline={task.dueDate} />}
          </div>
        )}
      </div>
      {task.notes && <p className={styles.notes}>{task.notes}</p>}
      {(task.dueDate || task.projectId || task.goalId) && (
        <Tile aria-label="Details">
          <dl className={styles.details}>
            {task.dueDate && (
              <div className={styles.row}>
                <dt>Due</dt>
                <dd>{formatDate(task.dueDate)}</dd>
              </div>
            )}
            {task.projectId ? (
              <div className={styles.row}>
                <dt>Project</dt>
                <dd>
                  <button type="button" className={styles.link} onClick={() => navigate({ name: 'project', id: task.projectId! })}>
                    <span>{projectTitle}</span>
                    <ChevronRight aria-hidden="true" />
                  </button>
                </dd>
              </div>
            ) : (
              task.goalId && (
                <div className={styles.row}>
                  <dt>Goal</dt>
                  <dd>{goalTitle}</dd>
                </div>
              )
            )}
          </dl>
        </Tile>
      )}
      <LogSection target={{ taskId: task.id }} color={projectColor ?? undefined} emptyAction={false} />
      <div className={styles.actionBar} data-dock>
        {open ? (
          <>
            <Button variant="primary" icon={<Check />} onClick={() => void completeAndLeave()}>
              Complete
            </Button>
            <StartFocusButton target={{ taskId: task.id }} />
          </>
        ) : (
          <Button variant="primary" icon={<RotateCcw />} onClick={() => void reopenTask(db, clock, task.id)}>
            Reopen
          </Button>
        )}
      </div>
      {editing && <TaskSheet task={task} onDeleted={afterDelete} onClose={() => setEditing(false)} />}
      {confirming && (
        <ConfirmDialog
          title="Delete task"
          text={`Delete "${task.title}"? Work already logged on it stays.`}
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false);
            setDeleting(true);
            void deleteTask(db, clock, task.id).then(afterDelete);
          }}
        />
      )}
    </div>
  );
}
