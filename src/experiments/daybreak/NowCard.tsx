import { ArrowDown, CircleCheck, Play } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { useServices } from '../../app/services.ts';
import { Button } from '../../core/ui/components/Button.tsx';
import { DeadlineBadge } from '../../core/ui/components/DeadlineBadge.tsx';
import { useMessages } from '../../core/ui/messages/MessageProvider.tsx';
import type { TodoItem } from '../../features/home/data/home-queries.ts';
import { moveTodoTask } from '../../features/tasks/data/tasks-repository.ts';
import { useOpenTask } from '../../features/tasks/ui/TaskPopup.tsx';
import { useCompleteTask } from '../../features/tasks/ui/useCompleteTask.ts';
import type { TimerView } from '../../features/timer/data/timer-view.ts';
import { useStartFocus } from '../../features/timer/ui/useStartFocus.ts';
import styles from './NowCard.module.css';

const clock = () => new Date();

/** From this length on a title is set smaller. */
const LONG_TITLE = 48;

/**
 * The one answer to "what now?": the session while there is one, else the first To do task, else the question itself.
 * The session and the question are the focus panel (`focus`), which stays mounted here and keeps its shortcuts and text.
 */
export function NowCard({ session, todo, focus }: { session: TimerView | null; todo: TodoItem[]; focus: ReactNode }) {
  const top = session ? undefined : todo[0];
  const color = session ? session.projectColor : top?.projectColor;
  return (
    <section
      data-ui="now-card"
      className={styles.now}
      data-state={session ? 'session' : top ? 'task' : 'free'}
      aria-label="Now"
      style={color ? ({ '--pc': color } as CSSProperties) : undefined}
    >
      {top && <NowTask item={top} last={todo.length - 1} />}
      <div className={styles.focus}>{focus}</div>
    </section>
  );
}

function NowTask({ item: { task, context }, last }: { item: TodoItem; last: number }) {
  const { db } = useServices();
  const messages = useMessages();
  const complete = useCompleteTask();
  const openTask = useOpenTask();
  const { start } = useStartFocus();

  async function notNow() {
    await moveTodoTask(db, clock, task.id, last);
    messages.show({
      text: 'Moved to the end of To do',
      action: { label: 'Undo', run: () => void moveTodoTask(db, clock, task.id, 0) },
    });
  }

  return (
    <div data-part="task" className={styles.task}>
      <div data-ui="now-header" className={styles.head}>
        <h2>Now</h2>
        {task.dueDate && <DeadlineBadge deadline={task.dueDate} />}
      </div>
      <div data-ui="now-what" className={styles.what}>
        {context && <p data-part="context" className={styles.context}>{context}</p>}
        <button
          type="button"
          data-ui="now-title"
          data-part="title"
          className={styles.title}
          data-long={task.title.length > LONG_TITLE || undefined}
          onClick={() => openTask(task.id)}
        >
          <span>{task.title}</span>
        </button>
        {task.notes.trim() && <p className={styles.notes}>{task.notes}</p>}
      </div>
      <div className={styles.actions}>
        <Button variant="primary" className={styles.start} icon={<Play />} onClick={() => void start({ taskId: task.id })}>
          Start focus
        </Button>
        <Button variant="ghost" icon={<CircleCheck />} onClick={() => void complete(task)}>
          Complete
        </Button>
        {last > 0 && (
          <Button variant="ghost" icon={<ArrowDown />} title="Move to the end of To do" onClick={() => void notNow()}>
            Not now
          </Button>
        )}
      </div>
    </div>
  );
}
