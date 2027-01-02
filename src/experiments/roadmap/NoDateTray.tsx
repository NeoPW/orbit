import { ChevronDown, ChevronRight, FolderKanban, Target } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { useOpenTask } from '../../features/tasks/ui/TaskPopup.tsx';
import type { RoadmapData } from './data.ts';
import styles from './Roadmap.module.css';

interface NoDateTrayProps {
  undated: RoadmapData['undated'];
  selected: string | null;
  onSelect: (id: string) => void;
}

/** What has no place on the calendar. Absent when everything has a date. */
export function NoDateTray({ undated, selected, onSelect }: NoDateTrayProps) {
  const openTask = useOpenTask();
  const [open, setOpen] = useState(true);
  const count = undated.items.length + undated.tasks.length;
  if (count === 0) return null;

  return (
    <section data-ui="tray" className={styles.tray} aria-label="No date">
      <button type="button" className={styles.trayToggle} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <ChevronDown aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
        No date
        <span className={styles.count}>{count}</span>
      </button>
      {open && (
        <ul className={styles.trayItems}>
          {undated.items.map((item) => (
            <li key={item.id} style={{ '--c': item.color } as CSSProperties}>
              <button type="button" data-ui="tray-item" className={styles.trayItem} aria-pressed={selected === item.id} title={item.title} onClick={() => onSelect(item.id)}>
                {item.kind === 'goal' ? <Target aria-label="Goal" /> : <FolderKanban aria-label="Project" />}
                <span>{item.title}</span>
              </button>
            </li>
          ))}
          {undated.tasks.map(({ task, projectTitle, projectColor, goalTitle }) => {
            const context = projectTitle ?? goalTitle;
            return (
              <li key={task.id} style={{ '--c': projectColor ?? 'var(--color-text-muted)' } as CSSProperties}>
                <button type="button" data-ui="tray-item" className={styles.trayItem} title={context ? `${task.title} · ${context}` : task.title} onClick={() => openTask(task.id)}>
                  <i aria-hidden="true" />
                  <span>{task.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
