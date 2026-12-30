import { useId, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { keyIndex, wheelIndex, wheelOffset } from '../wheel.ts';
import styles from './TimeWheel.module.css';

export interface TimeWheelProps {
  label: string;
  /** The wheel offers 0 to count - 1. */
  count: number;
  value: number;
  onChange: (value: number) => void;
}

const two = (n: number) => String(n).padStart(2, '0');

/** A scroll-snapping column of numbers; the one in the middle is the chosen one. */
export function TimeWheel({ label, count, value, onChange }: TimeWheelProps) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const initial = useRef(value);

  // A frame later: this effect runs before the sheet's showModal(), and a closed dialog cannot be scrolled.
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (list.current) list.current.scrollTop = wheelOffset(initial.current);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function choose(next: number) {
    if (list.current) list.current.scrollTop = wheelOffset(next);
    if (next !== value) onChange(next);
  }

  function onKeyDown(event: KeyboardEvent) {
    const next = keyIndex(event.key, value, count);
    if (next === null) return;
    event.preventDefault();
    choose(next);
  }

  return (
    <div className={styles.wheel}>
      <div
        ref={list}
        className={styles.list}
        role="listbox"
        tabIndex={0}
        aria-label={label}
        aria-activedescendant={`${id}-${value}`}
        onKeyDown={onKeyDown}
        onScroll={(event) => {
          const next = wheelIndex(event.currentTarget.scrollTop, count);
          if (next !== value) onChange(next);
        }}
      >
        {Array.from({ length: count }, (_, i) => (
          <div key={i} id={`${id}-${i}`} role="option" aria-selected={i === value} className={styles.row} onClick={() => choose(i)}>
            {two(i)}
          </div>
        ))}
      </div>
    </div>
  );
}
