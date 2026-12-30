import { ArrowUp, CalendarDays, FolderKanban } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { useServices } from '../../../app/services.ts';
import { useFormatDate } from '../../../core/dates/useFormatDate.ts';
import { addDays, useToday } from '../../../core/dates/today.ts';
import { BottomSheet } from '../../../core/ui/components/BottomSheet.tsx';
import { Button } from '../../../core/ui/components/Button.tsx';
import { Calendar } from '../../../core/ui/components/Calendar.tsx';
import type { SelectOption } from '../../../core/ui/components/Select.tsx';
import selectStyles from '../../../core/ui/components/Select.module.css';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { useMessages } from '../../../core/ui/messages/MessageProvider.tsx';
import { createTask } from '../data/tasks-repository.ts';
import { parseNewTaskTitle } from '../domain/tasks.ts';
import { projectSuggestions, useTaskOptions } from './task-options.ts';
import { TaskSheet } from './TaskSheet.tsx';
import styles from './QuickAddSheet.module.css';

const clock = () => new Date();

/** A tap on the control leaves the focus, and so the keyboard, with the title. */
const keepFocus = (event: MouseEvent) => event.preventDefault();

const dot = (color: string) => <span className={styles.dot} style={{ '--dot': color } as CSSProperties} aria-hidden="true" />;

/** The phone's short form for a new task: a title and chips for the date and the project. "More" opens the full form. */
export function QuickAddSheet({ onClose }: { onClose: () => void }) {
  const { db } = useServices();
  const messages = useMessages();
  const today = useToday();
  const formatDate = useFormatDate();
  const tomorrow = addDays(today, 1);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState<string | null>(null);
  const [assignment, setAssignment] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [picker, setPicker] = useState<'date' | 'project' | null>(null);
  const [full, setFull] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const picked = useRef(false);
  const saving = useRef(false);
  const options = useTaskOptions(null, null);
  const chosen = [...(options?.projects ?? []), ...(options?.goals ?? [])].find((o) => o.value === assignment);
  const otherDate = dueDate !== null && dueDate !== today && dueDate !== tomorrow ? dueDate : null;
  const empty = title.trim() === '';

  // Back to the title after a picker closed.
  useEffect(() => {
    if (picker) picked.current = true;
    else if (picked.current) input.current?.focus();
  }, [picker]);

  const suggestions = projectSuggestions(title, options?.active ?? [], (id, rest) => {
    setTitle(rest);
    setAssignment(`project:${id}`);
    setError(undefined);
  });

  async function save() {
    if (!options || saving.current) return;
    const parsed = parseNewTaskTitle(title, options.active);
    if ('error' in parsed) return setError(parsed.error);
    if (parsed.title === '') return setError('Enter a title');
    const [kind, id] = (parsed.projectId ? `project:${parsed.projectId}` : assignment).split(':');
    saving.current = true;
    await createTask(db, clock, {
      title: parsed.title,
      notes: '',
      dueDate,
      projectId: kind === 'project' ? id! : null,
      goalId: kind === 'goal' ? id! : null,
    });
    messages.show({ text: 'Task added' });
    onClose();
  }

  if (full) return <TaskSheet initial={{ title, dueDate, assignment }} onClose={onClose} />;

  function choose(value: string) {
    setAssignment(value);
    setPicker(null);
  }

  const option = (o: SelectOption) => (
    <button key={o.value} type="button" role="option" aria-selected={o.value === assignment} className={selectStyles.option} onClick={() => choose(o.value)}>
      {o.color && dot(o.color)}
      <span className={selectStyles.optionLabel}>{o.label}</span>
      {o.value === assignment && <span aria-hidden="true">✓</span>}
    </button>
  );

  const dateChip = (label: string, date: string) => (
    <button
      type="button"
      className={styles.chip}
      aria-pressed={dueDate === date}
      onMouseDown={keepFocus}
      onClick={() => setDueDate(dueDate === date ? null : date)}
    >
      {label}
    </button>
  );

  return (
    <Sheet title="New task" bare guard={!empty} onClose={onClose} onSave={() => void save()}>
      <div className={styles.head}>
        <input
          ref={input}
          className={styles.title}
          aria-label="Title"
          aria-invalid={error ? true : undefined}
          placeholder="New task"
          autoComplete="off"
          enterKeyHint="done"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setError(undefined);
          }}
        />
        <Button variant="ghost" onClick={() => setFull(true)}>
          More
        </Button>
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {suggestions.length > 0 && (
        <div className={styles.suggestions} role="group" aria-label="Suggestions">
          {suggestions.map((s) => (
            <button key={s.key} type="button" className={styles.suggestion} onMouseDown={keepFocus} onClick={s.choose}>
              {s.color && dot(s.color)}
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      )}
      <div className={styles.bar}>
        <div className={styles.chips}>
          {dateChip('Today', today)}
          {dateChip('Tomorrow', tomorrow)}
          <button type="button" className={styles.chip} aria-pressed={otherDate !== null} aria-haspopup="dialog" onClick={() => setPicker('date')}>
            <CalendarDays aria-hidden="true" />
            {otherDate ? formatDate(otherDate) : 'Date'}
          </button>
          <button
            type="button"
            className={`${styles.chip} ${chosen ? styles.assigned : ''}`}
            style={chosen?.color ? ({ '--dot': chosen.color } as CSSProperties) : undefined}
            aria-pressed={chosen !== undefined}
            aria-haspopup="dialog"
            onClick={() => setPicker('project')}
          >
            {chosen?.color ? dot(chosen.color) : <FolderKanban aria-hidden="true" />}
            <span className={styles.chipText}>{chosen?.label ?? 'Project'}</span>
          </button>
        </div>
        <button type="submit" className={styles.send} aria-label="Add task" disabled={empty} onMouseDown={keepFocus}>
          <ArrowUp aria-hidden="true" />
        </button>
      </div>
      {picker === 'date' && (
        <BottomSheet label="Date" title="Date" onClose={() => setPicker(null)}>
          <Calendar
            value={dueDate}
            onPick={(date) => {
              setDueDate(date);
              setPicker(null);
            }}
          />
        </BottomSheet>
      )}
      {picker === 'project' && (
        <BottomSheet label="Project" title="Project" onClose={() => setPicker(null)}>
          <div role="listbox" aria-label="Project" className={selectStyles.sheetList}>
            {option({ value: '', label: 'Standalone' })}
            {!!options?.projects.length && (
              <div role="group" aria-label="Projects">
                <div className={selectStyles.groupLabel} aria-hidden="true">
                  Projects
                </div>
                {options.projects.map(option)}
              </div>
            )}
            {!!options?.goals.length && (
              <div role="group" aria-label="Goals">
                <div className={selectStyles.groupLabel} aria-hidden="true">
                  Goals
                </div>
                {options.goals.map(option)}
              </div>
            )}
          </div>
        </BottomSheet>
      )}
    </Sheet>
  );
}
