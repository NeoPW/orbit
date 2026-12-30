import { Check, Play } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { HabitItem } from '../data/home-queries.ts';
import styles from './PhoneHabits.module.css';

export interface PhoneHabitsProps {
  habits: HabitItem[];
  /** The habit highlighted by the keyboard (a narrow window on the desktop). */
  highlightedId?: string;
  onToggle: (habit: HabitItem) => void;
  onStart: (habit: HabitItem) => void;
}

/** The habits due today as full-width rows: the whole row checks, the button at its right starts a focus session. */
export function PhoneHabits({ habits, highlightedId, onToggle, onStart }: PhoneHabitsProps) {
  return (
    <ul className={styles.list}>
      {habits.map((habit) => (
        <li
          key={habit.id}
          ref={highlightedId === habit.id ? (node) => node?.scrollIntoView({ block: 'nearest' }) : undefined}
          className={`${styles.row} ${habit.checked ? styles.checked : ''}`}
          data-highlighted={highlightedId === habit.id || undefined}
        >
          <button type="button" className={styles.toggle} aria-pressed={habit.checked} onClick={() => onToggle(habit)}>
            <span className={styles.box} aria-hidden="true">
              {habit.checked && <Check />}
            </span>
            <span className={styles.text}>
              <span className={styles.title}>{habit.title}</span>
              {habit.label && (
                <span className={styles.label} style={habit.projectColor ? ({ '--pc': habit.projectColor } as CSSProperties) : undefined}>
                  {habit.projectColor && <span className={styles.dot} aria-hidden="true" />}
                  <span className={styles.name}>{habit.label}</span>
                </span>
              )}
            </span>
          </button>
          <button type="button" className={styles.start} aria-label={`Start focus on ${habit.title}`} onClick={() => onStart(habit)}>
            <Play aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
