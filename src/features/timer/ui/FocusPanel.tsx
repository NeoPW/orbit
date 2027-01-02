import { CircleCheck, Focus, Maximize2, Pause, Play, Square } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { withShortcut } from '../../../app/shortcuts/keys.ts';
import { focusFieldRequest, sessionRequest } from '../../../app/shortcuts/requests.ts';
import { useNow } from '../../../core/dates/today.ts';
import { Chip } from '../../../core/ui/components/Chip.tsx';
import { workedMs, type SessionClock } from '../domain/timer.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { navigate } from '../../../core/routing/useRoute.ts';
import { Button, IconButton } from '../../../core/ui/components/Button.tsx';
import { useServices } from '../../../app/services.ts';
import { useIsPhone } from '../../../core/ui/useIsPhone.ts';
import type { ActiveProjectItem } from '../../home/data/home-queries.ts';
import { listActiveHabitOptions } from '../../home/data/home-queries.ts';
import { createTask, listOpenTasks } from '../../tasks/data/tasks-repository.ts';
import { getTimerView, type TimerView } from '../data/timer-view.ts';
import styles from './FocusPanel.module.css';
import { quickStartPlan, type QuickStartPlan } from '../domain/quick-start.ts';
import { QuickStartField } from './QuickStartField.tsx';
import { TimerReadout } from './TimerReadout.tsx';
import { useStartFocus } from './useStartFocus.ts';
import { useSessionActions, type SessionActions } from './useSessionActions.tsx';

const clock = () => new Date();

export interface FocusPanelProps {
  /** The active projects, for `# project` and for starting on a project. */
  projects: ActiveProjectItem[];
}

/** Home's focus panel: type what to work on and start (also while a session is paused), or the running session with Pause, Complete, End and Focus mode. */
export function FocusPanel({ projects }: FocusPanelProps) {
  const view = useLiveQuery(getTimerView, []);
  if (view === undefined) return <section className={styles.panel} aria-label="Focus" />;
  if (view && view.timer.pausedAt === null) return <Running view={view} />;
  // While paused, the field stays available: starting something else ends the paused session.
  return <Idle projects={projects} paused={view} />;
}

function Idle({ projects, paused }: FocusPanelProps & { paused: TimerView | null }) {
  const { db } = useServices();
  const { start } = useStartFocus();
  const isPhone = useIsPhone();
  const openTasks = useLiveQuery(listOpenTasks, []);
  const habitOptions = useLiveQuery(listActiveHabitOptions, []);
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<{ id: string; kind: 'task' | 'habit' | 'project' } | null>(null);
  const panel = useRef<HTMLElement>(null);

  // `F` puts the cursor in the field, also when it asked before Home was shown.
  useEffect(
    () =>
      focusFieldRequest.subscribe(() => {
        const input = panel.current?.querySelector<HTMLInputElement>('input');
        input?.focus();
        input?.scrollIntoView({ block: 'nearest' });
      }),
    [],
  );

  const taskOptions = [
    ...(openTasks ?? []).map((v) => ({
      id: v.task.id,
      kind: 'task' as const,
      title: v.task.title,
      projectId: v.task.projectId,
      projectTitle: v.projectTitle,
      projectColor: v.projectColor,
    })),
    ...(habitOptions ?? []).map((h) => ({
      id: h.id,
      kind: 'habit' as const,
      title: h.title,
      projectId: h.projectId,
      projectTitle: h.projectTitle,
      projectColor: h.projectColor,
    })),
  ];
  const projectOptions = projects.map((p) => ({
    id: p.view.project.id,
    title: p.view.project.title,
    color: p.view.color,
  }));
  const plan: QuickStartPlan = picked
    ? picked.kind === 'habit'
      ? { kind: 'habit', habitId: picked.id }
      : picked.kind === 'project'
        ? { kind: 'project', projectId: picked.id }
        : { kind: 'task', taskId: picked.id }
    : quickStartPlan(text, taskOptions, projectOptions);
  const error = plan.kind === 'error' ? plan.message : null;
  const canStart = plan.kind !== 'empty' && plan.kind !== 'error';

  async function begin() {
    if (!canStart) return;
    if (plan.kind === 'task') await start({ taskId: plan.taskId });
    else if (plan.kind === 'habit') await start({ habitId: plan.habitId });
    else if (plan.kind === 'project') await start({ projectId: plan.projectId });
    else if (plan.kind === 'new') {
      const taskId = await createTask(db, clock, {
        title: plan.title,
        notes: '',
        dueDate: null,
        projectId: plan.projectId,
        goalId: null,
      });
      await start({ taskId });
    }
  }

  return (
    <section ref={panel} data-ui="focus-panel" className={styles.panel} aria-label="Focus">
      {!isPhone && (
        <h2 className={styles.heading}>
          <Focus aria-hidden="true" /> Focus
        </h2>
      )}
      {paused && <PausedSession view={paused} />}
      <div className={styles.row}>
        <div className={styles.choose}>
          <QuickStartField
            value={text}
            onChange={(value) => {
              setText(value);
              setPicked(null);
            }}
            tasks={taskOptions}
            projects={projectOptions}
            onPickTask={(task) => {
              setText(task.title);
              setPicked({ id: task.id, kind: task.kind });
            }}
            onPickProject={(project) => {
              setText(project.title);
              setPicked({ id: project.id, kind: 'project' });
            }}
            onSubmit={() => void begin()}
            error={error}
            compact={isPhone}
          />
        </div>
        {isPhone ? (
          <IconButton label="Start" tooltip="none" icon={<Play />} className={styles.go} disabled={!canStart} onClick={() => void begin()} />
        ) : (
          <Button variant="primary" icon={<Play />} disabled={!canStart} onClick={() => void begin()}>
            Start
          </Button>
        )}
      </div>
    </section>
  );
}

/** The project of the running timer (its name and colour come with the timer view). */
function runningProject(view: TimerView): { name: string; color: string } | null {
  return view.projectColor && view.projectName ? { name: view.projectName, color: view.projectColor } : null;
}

function SessionProgress({ session, limitMinutes }: { session: SessionClock; limitMinutes: number }) {
  const now = useNow(1000);
  const percent = Math.min(100, Math.round((workedMs(session, now) / (limitMinutes * 60000)) * 100));
  return (
    <div
      className={styles.progress}
      role="progressbar"
      aria-label="Session progress"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={styles.progressFill} style={{ width: `${percent}%` }} />
    </div>
  );
}

/** `P`, `R`, `C` and `E` on Home (sent only while a session exists): pause a running session, resume a paused one, open the Complete dialog, end it. */
function useSessionKeys({ pause, resume, askComplete, end }: SessionActions) {
  useEffect(
    () => sessionRequest.subscribe((what) => (what === 'pause' ? pause() : what === 'resume' ? resume() : what === 'end' ? end() : askComplete())),
    [pause, resume, askComplete, end],
  );
}

/** Ends the session; its task stays open. An icon on the phone, where the buttons share one row. */
function EndButton({ onEnd }: { onEnd: () => void }) {
  const isPhone = useIsPhone();
  if (isPhone) return <IconButton label="End" tooltip="none" icon={<Square />} className={styles.iconAction} onClick={onEnd} />;
  return (
    <Button icon={<Square />} onClick={onEnd} title={withShortcut('End, the task stays open', 'session-end')}>
      End
    </Button>
  );
}

/** A paused session, compact above the field: what it ran for, its time, Resume, Complete, End and Focus mode. */
function PausedSession({ view }: { view: TimerView }) {
  const actions = useSessionActions(view);
  useSessionKeys(actions);
  const project = runningProject(view);
  return (
    <div className={styles.paused} style={project ? ({ '--pc': project.color } as CSSProperties) : undefined}>
      <div className={styles.pausedWhat}>
        {project && <Chip projectColor={project.color}>{project.name}</Chip>}
        <span className={styles.pausedTitle}>{view.title}</span>
      </div>
      <div className={styles.pausedReadout}>
        <TimerReadout session={view.timer} limitMinutes={view.timer.plannedMinutes} />
      </div>
      <div className={styles.actions}>
        <Button icon={<Play />} onClick={actions.resume}>
          Resume
        </Button>
        <Button icon={<CircleCheck />} onClick={actions.askComplete}>
          Complete
        </Button>
        <EndButton onEnd={actions.end} />
        <IconButton label="Focus mode" icon={<Maximize2 />} onClick={() => navigate({ name: 'focus' })} />
      </div>
      {actions.dialogs}
    </div>
  );
}

function Running({ view }: { view: TimerView }) {
  const actions = useSessionActions(view);
  useSessionKeys(actions);
  const { timer } = view;
  const project = runningProject(view);
  const paused = timer.pausedAt !== null;
  const isPhone = useIsPhone();
  const focusMode = () => navigate({ name: 'focus' });
  return (
    <section
      data-ui="focus-panel"
      data-running
      className={`${styles.panel} ${styles.raised}`}
      aria-label="Focus"
      style={project ? ({ '--pc': project.color } as CSSProperties) : undefined}
    >
      <div className={styles.running}>
        <div className={styles.what}>
          <div className={styles.tags}>
            <span className={styles.state}>
              <span className={styles.stateDot} aria-hidden="true" />
              {paused ? 'Paused' : 'Running'}
            </span>
            {project && <Chip projectColor={project.color}>{project.name}</Chip>}
          </div>
          <span className={styles.title}>{view.title}</span>
        </div>
        <div className={styles.readout}>
          <TimerReadout session={timer} limitMinutes={timer.plannedMinutes} />
        </div>
      </div>
      {timer.plannedMinutes !== null && <SessionProgress session={timer} limitMinutes={timer.plannedMinutes} />}
      <div className={styles.buttons}>
        <div className={styles.actions}>
          {paused ? (
            <Button variant="primary" icon={<Play />} onClick={actions.resume}>
              Resume
            </Button>
          ) : (
            <Button variant="primary" icon={<Pause />} onClick={actions.pause}>
              Pause
            </Button>
          )}
          <Button icon={<CircleCheck />} onClick={actions.askComplete}>
            Complete
          </Button>
          <EndButton onEnd={actions.end} />
        </div>
        {isPhone ? (
          <IconButton label="Focus mode" tooltip="none" icon={<Maximize2 />} className={styles.iconAction} onClick={focusMode} />
        ) : (
          <Button icon={<Maximize2 />} onClick={focusMode}>
            Focus mode
          </Button>
        )}
      </div>
      {actions.dialogs}
    </section>
  );
}
