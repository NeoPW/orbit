import { Check } from 'lucide-react';
import { useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { addDays, useToday } from '../../../core/dates/today.ts';
import { useFormatDay } from '../../../core/dates/useFormatDate.ts';
import { BottomSheet } from '../../../core/ui/components/BottomSheet.tsx';
import { Calendar } from '../../../core/ui/components/Calendar.tsx';
import { useMessages } from '../../../core/ui/messages/MessageProvider.tsx';
import { setDueDate, type Task } from '../data/tasks-repository.ts';
import { dayLabel, nextMonday } from '../domain/due.ts';
import styles from './DueSheet.module.css';

const clock = () => new Date();

/** The sheet for changing a task's date (a left swipe on the phone): a few quick choices, the calendar, or none. */
export function DueSheet({ task, onClose }: { task: Task; onClose: () => void }) {
  const { db } = useServices();
  const messages = useMessages();
  const today = useToday();
  const [picking, setPicking] = useState(false);
  const formatDay = useFormatDay();
  const label = (date: string) => dayLabel(date, formatDay);
  const current = task.dueDate;
  const quick = [
    { label: 'Today', date: today },
    { label: 'Tomorrow', date: addDays(today, 1) },
    { label: 'Next week', date: nextMonday(today) },
  ];
  const other = current && !quick.some((c) => c.date === current) ? current : null;

  function choose(date: string | null) {
    onClose();
    if (date === current) return;
    void setDueDate(db, clock, task.id, date).then(() => {
      messages.show({
        text: date ? `Due ${label(date)}` : 'Date removed',
        action: { label: 'Undo', run: () => void setDueDate(db, clock, task.id, current) },
      });
    });
  }

  if (picking) {
    return (
      <BottomSheet label="Due date" title={task.title} onClose={() => setPicking(false)}>
        <Calendar value={current} onPick={choose} />
      </BottomSheet>
    );
  }

  const option = (text: string, date: string | null, marked: boolean, onClick: () => void) => (
    <button key={text} type="button" className={styles.option} aria-current={marked || undefined} onClick={onClick}>
      <span>{text}</span>
      {marked && <Check aria-hidden="true" />}
      {date && <span className={styles.date}>{label(date)}</span>}
    </button>
  );
  return (
    <BottomSheet label="Due date" title={task.title} onClose={onClose}>
      {quick.map((c) => option(c.label, c.date, c.date === current, () => choose(c.date)))}
      {option('Pick a date', other, other !== null, () => setPicking(true))}
      {current && option('No date', null, false, () => choose(null))}
    </BottomSheet>
  );
}
