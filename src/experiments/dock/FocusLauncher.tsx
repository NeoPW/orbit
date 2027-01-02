import { Play } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useServices } from '../../app/services.ts';
import { useLiveQuery } from '../../core/db/live.ts';
import { Button } from '../../core/ui/components/Button.tsx';
import { createTask } from '../../features/tasks/data/tasks-repository.ts';
import { quickStartPlan } from '../../features/timer/domain/quick-start.ts';
import { QuickStartField } from '../../features/timer/ui/QuickStartField.tsx';
import { useStartFocus } from '../../features/timer/ui/useStartFocus.ts';
import type { LogTarget } from '../../features/work-log/data/log-repository.ts';
import { loadFocusOptions } from './data.ts';
import styles from './FocusLauncher.module.css';

const clock = () => new Date();

/** Beside the dock: start focus from any screen, on one of the next tasks or on what is typed (as in Home's focus field). */
export function FocusLauncher({ onClose }: { onClose: () => void }) {
  const { db } = useServices();
  const { start } = useStartFocus();
  const options = useLiveQuery(loadFocusOptions, []);
  const [text, setText] = useState('');
  const panel = useRef<HTMLDivElement>(null);
  const loaded = options !== undefined;

  useEffect(() => {
    if (loaded) panel.current?.querySelector('input')?.focus();
  }, [loaded]);

  if (!options) return null;
  const plan = quickStartPlan(text, options.tasks, options.projects);

  // Starting opens focus mode, which takes the dock and this panel away.
  async function begin() {
    if (plan.kind === 'task') await start({ taskId: plan.taskId });
    else if (plan.kind === 'habit') await start({ habitId: plan.habitId });
    else if (plan.kind === 'project') await start({ projectId: plan.projectId });
    else if (plan.kind === 'new') {
      const taskId = await createTask(db, clock, { title: plan.title, notes: '', dueDate: null, projectId: plan.projectId, goalId: null });
      await start({ taskId });
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    // The field's suggestions close first.
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  }

  const startOn = (target: LogTarget) => void start(target);
  return (
    <div ref={panel} role="dialog" aria-label="Start focus" data-ui="focus-launcher" className={styles.panel} onKeyDown={onKeyDown}>
      {options.next.length > 0 && (
        <ul className={styles.next} aria-label="Next tasks">
          {options.next.map((task) => (
            <li key={task.id}>
              <button type="button" className={styles.task} onClick={() => startOn({ taskId: task.id })}>
                <span className={styles.dot} style={task.projectColor ? ({ '--pc': task.projectColor } as CSSProperties) : undefined} aria-hidden="true" />
                <span className={styles.title}>{task.title}</span>
                <Play className={styles.play} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.row}>
        <div className={styles.field}>
          <QuickStartField
            value={text}
            onChange={setText}
            tasks={options.tasks}
            projects={options.projects}
            onPickTask={(task) => startOn(task.kind === 'habit' ? { habitId: task.id } : { taskId: task.id })}
            onPickProject={(project) => startOn({ projectId: project.id })}
            onSubmit={() => void begin()}
            error={plan.kind === 'error' ? plan.message : null}
            compact
          />
        </div>
        <Button variant="primary" disabled={plan.kind === 'empty' || plan.kind === 'error'} onClick={() => void begin()}>
          Start
        </Button>
      </div>
    </div>
  );
}
