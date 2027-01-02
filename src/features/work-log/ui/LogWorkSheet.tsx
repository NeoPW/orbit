import { Fragment, useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { localToday } from '../../../core/dates/deadline.ts';
import { useNow, useToday } from '../../../core/dates/today.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { DateField } from '../../../core/ui/components/DateField.tsx';
import { TextField } from '../../../core/ui/components/TextField.tsx';
import { useMessages } from '../../../core/ui/messages/MessageProvider.tsx';
import { addManualEntry, listAllEntries, listLogTargets, type LogTarget } from '../data/log-repository.ts';
import { clockText, lastLoggedBy, readWorkTime, recentFirst, storedTime, type WorkTimeField } from '../domain/work-log.ts';
import { WorkTimeFields } from './WorkTimeFields.tsx';
import styles from './LogWorkSheet.module.css';

export type { LogTarget };

const clock = () => new Date();

/** Where the sheet starts: the day (today when left out) and, for a range marked on the day line, its times. */
export interface LogWorkTime {
  day?: string;
  start?: string;
  end?: string;
}

/**
 * Log work by hand: start, end, day and note, on `target`. Without a target the sheet lists the active
 * projects and open tasks outside projects, recently used first; choosing one saves.
 */
export function LogWorkSheet({ target, time, onClose }: { target?: LogTarget; time?: LogWorkTime; onClose: () => void }) {
  const { db } = useServices();
  const messages = useMessages();
  const today = useToday();
  const now = useNow(1000);
  const [day, setDay] = useState<string | null>(() => time?.day ?? localToday());
  const [start, setStart] = useState<string | null>(time?.start ?? null);
  /** 'now' until the user enters an end: the current time today, empty on an earlier day. */
  const [chosenEnd, setEnd] = useState<string | null>(time?.end ?? 'now');
  const [valid, setValid] = useState({ day: true, start: true, end: true });
  const [error, setError] = useState<{ field: WorkTimeField; text: string } | null>(null);
  const [note, setNote] = useState('');
  const endFollows = chosenEnd === 'now' && day === today;
  const end = chosenEnd !== 'now' ? chosenEnd : endFollows ? clockText(now) : null;
  const length = day ? readWorkTime({ day, start, end, mayStartDayBefore: true }, now) : null;
  const errorAt = (field: WorkTimeField) => (error?.field === field ? error.text : undefined);
  const choices = useLiveQuery(
    async (database) => {
      if (target) return { projects: [], tasks: [] };
      const [targets, entries] = await Promise.all([listLogTargets(database), listAllEntries(database)]);
      const byTask = lastLoggedBy(entries, 'taskId');
      return {
        projects: recentFirst(targets.projects, lastLoggedBy(entries, 'projectId')).map((p) => ({
          ...p,
          tasks: recentFirst(p.tasks, byTask),
        })),
        tasks: recentFirst(targets.tasks, byTask),
      };
    },
    [target === undefined],
  );

  async function save(chosen: LogTarget | undefined) {
    if (!chosen) return;
    if (!valid.day || !valid.start || !valid.end) return;
    if (!day) {
      setError({ field: 'day', text: 'Enter a day' });
      return;
    }
    const at = clock();
    const read = readWorkTime({ day, start, end: endFollows ? clockText(at) : end, mayStartDayBefore: true }, at);
    if (!read.ok) {
      setError({ field: read.field, text: read.error });
      return;
    }
    // Work that ends now keeps the exact time, so it is the newest entry.
    const occurredAt = endFollows ? at : (storedTime('manual', read) ?? (day === localToday(at) ? at : null));
    if (!occurredAt) {
      setError({ field: 'start', text: 'Enter when you worked' });
      return;
    }
    await addManualEntry(db, clock, { target: chosen, durationMinutes: read.minutes, note, occurredAt });
    messages.show({ text: 'Work logged' });
    onClose();
  }

  return (
    <Sheet title="Log work" onClose={onClose} onSave={() => void save(target)} saveDisabled={!target}>
      <WorkTimeFields
        start={start}
        end={end}
        minutes={length?.ok ? length.minutes : null}
        onStart={(value) => {
          setStart(value);
          setError(null);
        }}
        onEnd={(value) => {
          setEnd(value);
          setError(null);
        }}
        onStartValidity={(ok) => setValid((v) => ({ ...v, start: ok }))}
        onEndValidity={(ok) => {
          setValid((v) => ({ ...v, end: ok }));
          // Half-typed text must not be replaced when the clock moves on.
          if (!ok) setEnd(end);
        }}
        startError={errorAt('start')}
        endError={errorAt('end')}
      />
      <DateField
        label="Day"
        required
        past
        value={day}
        onChange={(value) => {
          setDay(value);
          setError(null);
        }}
        onValidity={(ok) => setValid((v) => ({ ...v, day: ok }))}
        error={errorAt('day')}
      />
      <TextField label="Note" value={note} onChange={(event) => setNote(event.target.value)} />
      {!target && choices && (
        <>
          {choices.projects.length > 0 && (
            <ChoiceGroup
              title="Projects"
              items={choices.projects}
              onChoose={(id) => void save({ projectId: id })}
              onChooseChild={(id) => void save({ taskId: id })}
            />
          )}
          {choices.tasks.length > 0 && <ChoiceGroup title="Tasks" items={choices.tasks} onChoose={(id) => void save({ taskId: id })} />}
          {choices.projects.length === 0 && choices.tasks.length === 0 && <p className={styles.none}>No active projects or open tasks</p>}
        </>
      )}
    </Sheet>
  );
}

function ChoiceGroup({
  title,
  items,
  onChoose,
  onChooseChild,
}: {
  title: string;
  items: {
    id: string;
    title: string;
    tasks?: { id: string; title: string }[];
  }[];
  onChoose: (id: string) => void;
  /** Chooses one of an item's tasks, listed indented below it. */
  onChooseChild?: (id: string) => void;
}) {
  return (
    <div className={styles.group} role="group" aria-label={title}>
      <h3>{title}</h3>
      {items.map((item) => (
        <Fragment key={item.id}>
          <button type="button" className={styles.choice} onClick={() => onChoose(item.id)}>
            {item.title}
          </button>
          {item.tasks?.map((task) => (
            <button key={task.id} type="button" className={`${styles.choice} ${styles.child}`} onClick={() => onChooseChild?.(task.id)}>
              {task.title}
            </button>
          ))}
        </Fragment>
      ))}
    </div>
  );
}
