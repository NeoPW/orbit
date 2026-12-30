import { useEffect, useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import { Checkbox } from '../../../core/ui/components/Checkbox.tsx';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { TextField } from '../../../core/ui/components/TextField.tsx';
import type { NextStepChoice, Task } from '../../tasks/data/tasks-repository.ts';
import { nextStepBeforeStop } from '../data/next-step-before-stop.ts';
import type { Timer } from '../data/timer-repository.ts';
import { nextStepAnswer } from '../domain/next-step-answer.ts';
import { formatElapsed } from '../domain/timer.ts';
import styles from './PhoneCompleteSheet.module.css';

/** How many open tasks show before "Show all". */
const SHOWN = 5;

export interface PhoneCompleteSheetProps {
  timer: Timer;
  /** What the timer ran for. */
  title: string;
  workedMs: number;
  /** Offers "Mark as done today" (a habit session whose habit is not checked yet). */
  offerMarkDone: boolean;
  /** `next` is there only when "What's next?" was asked. */
  onComplete: (note: string, markDone: boolean, next?: NextStepChoice) => void;
  onCancel: () => void;
}

/**
 * The phone's one sheet for completing a session: "What did you get done?" and, when this completion leaves the
 * project without a next step, "What's next?". Render it only while it is open.
 */
export function PhoneCompleteSheet({ timer, ...props }: PhoneCompleteSheetProps) {
  const { db } = useServices();
  // Undefined until it is known whether the second part is asked: the sheet opens with its final content.
  const [next, setNext] = useState<{ candidates: Task[] } | null>();

  useEffect(() => {
    let active = true;
    void nextStepBeforeStop(db, () => new Date(), timer).then((found) => {
      if (active) setNext(found);
    });
    return () => {
      active = false;
    };
    // Only when the sheet opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return next === undefined ? null : <CompleteForm next={next} {...props} />;
}

function CompleteForm({
  next,
  title,
  workedMs,
  offerMarkDone,
  onComplete,
  onCancel,
}: Omit<PhoneCompleteSheetProps, 'timer'> & { next: { candidates: Task[] } | null }) {
  const [note, setNote] = useState('');
  const [markDone, setMarkDone] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [all, setAll] = useState(false);
  const [saving, setSaving] = useState(false);
  const candidates = next?.candidates ?? [];

  return (
    <Sheet
      title="What did you get done?"
      saveLabel="Complete"
      saveDisabled={saving}
      // With "What's next?" the keyboard would cover it, so it opens only on a tap.
      autoFocus={next === null}
      onClose={onCancel}
      onSave={() => {
        setSaving(true);
        onComplete(note, offerMarkDone && markDone, next ? nextStepAnswer(newTitle, picked) : undefined);
      }}
    >
      <p className={styles.hint}>
        {title} &middot; {formatElapsed(workedMs)}
      </p>
      <TextField label="Note (optional)" type="text" value={note} onChange={(event) => setNote(event.target.value)} />
      {offerMarkDone && <Checkbox label="Mark as done today" checked={markDone} onChange={setMarkDone} />}
      {next && (
        <section className={styles.next}>
          <h3>What&apos;s next?</h3>
          <TextField
            label="New task"
            type="text"
            value={newTitle}
            onChange={(event) => {
              setNewTitle(event.target.value);
              if (event.target.value !== '') setPicked([]);
            }}
          />
          {candidates.length > 0 && (
            <div className={styles.list} role="group" aria-label="Open tasks">
              {(all ? candidates : candidates.slice(0, SHOWN)).map((task) => (
                <Checkbox
                  key={task.id}
                  label={task.title}
                  checked={picked.includes(task.id)}
                  onChange={(on) => {
                    setNewTitle('');
                    setPicked((current) => (on ? [...current, task.id] : current.filter((id) => id !== task.id)));
                  }}
                />
              ))}
            </div>
          )}
          {!all && candidates.length > SHOWN && (
            <Button variant="ghost" onClick={() => setAll(true)}>
              Show all ({candidates.length})
            </Button>
          )}
        </section>
      )}
    </Sheet>
  );
}
