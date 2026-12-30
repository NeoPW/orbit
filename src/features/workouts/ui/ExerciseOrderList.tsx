import { GripVertical, X } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { IconButton } from '../../../core/ui/components/Button.tsx';
import { longPressFeedback } from '../../../core/ui/haptics.ts';
import { insertionIndex, useRowDrag } from '../../tasks/ui/useRowDrag.ts';
import styles from './ExerciseOrderList.module.css';
import form from './WorkoutSheet.module.css';

export interface ExerciseOrderListProps {
  ids: string[];
  /** The exercises linked with their successor. */
  supersets: ReadonlySet<string>;
  nameOf: (id: string) => string;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
  /** What an exercise's card shows below its name. */
  children: (id: string, index: number) => ReactNode;
}

/** The element that scrolls `element`, if any. */
function scrollerOf(element: HTMLElement): HTMLElement | null {
  for (let at = element.parentElement; at; at = at.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  }
  return null;
}

/**
 * The exercise cards of the workout form, reordered by a handle (or Alt+Up/Down on it). While one is dragged the
 * cards show their names only, so that a long workout fits on the screen.
 */
export function ExerciseOrderList({ ids, supersets, nameOf, onMove, onRemove, children }: ExerciseOrderListProps) {
  const container = useRef<HTMLUListElement>(null);
  const [lifting, setLifting] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const refocus = useRef<string | null>(null);
  const dropped = useRef<string | null>(null);

  function move(id: string, to: number) {
    onMove(ids.indexOf(id), to);
    setAnnouncement(`${nameOf(id)} moved to place ${to + 1} of ${ids.length}`);
  }

  const { drag, start } = useRowDrag<number>({
    container,
    resolve: (id, y, area) => insertionIndex(area.rows, id, y),
    onDrop: (id, to) => {
      if (ids.indexOf(id) !== to) move(id, to);
    },
  });
  const compact = lifting || drag !== null;

  function lift(event: PointerEvent<HTMLButtonElement>, id: string) {
    const list = container.current;
    if (event.button !== 0 || !list) return;
    longPressFeedback();
    dropped.current = id;
    const handle = event.currentTarget;
    const before = handle.getBoundingClientRect().top;
    // The rows are measured once, by `start`, so they are made small first. The list keeps its height and the
    // grabbed handle its place under the finger.
    list.style.minHeight = `${list.offsetHeight}px`;
    flushSync(() => setLifting(true));
    const scroller = scrollerOf(list);
    if (scroller) scroller.scrollTop += handle.getBoundingClientRect().top - before;
    const above = before - handle.getBoundingClientRect().top;
    if (above > 0) list.style.paddingTop = `${above}px`;
    start(event, id);
    setLifting(false);
  }

  // After the drop the cards are full size again: bring the moved one into view.
  useEffect(() => {
    const list = container.current;
    if (compact || !list || !dropped.current) return;
    list.style.minHeight = '';
    list.style.paddingTop = '';
    list.querySelector(`[data-task-id="${dropped.current}"]`)?.scrollIntoView?.({ block: 'nearest' });
    dropped.current = null;
  }, [compact]);

  // After a keyboard move the card is re-rendered in its new place; give its handle the focus back.
  useEffect(() => {
    if (!refocus.current) return;
    container.current?.querySelector<HTMLElement>(`[data-task-id="${refocus.current}"] [data-handle]`)?.focus();
    refocus.current = null;
  }, [ids]);

  function onHandleKey(event: KeyboardEvent, id: string) {
    if (!event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    const to = ids.indexOf(id) + (event.key === 'ArrowUp' ? -1 : 1);
    if (to < 0 || to >= ids.length) return;
    refocus.current = id;
    move(id, to);
  }

  /** Where the drop line shows: before a card, or after the last one. */
  function markerOf(id: string): 'before' | 'after' | undefined {
    if (!drag || drag.target === null || id === drag.id) return undefined;
    const others = ids.filter((other) => other !== drag.id);
    if (others[drag.target] === id) return 'before';
    return drag.target >= others.length && others.at(-1) === id ? 'after' : undefined;
  }

  return (
    <div>
      <ul ref={container} className={`${form.list} ${compact ? styles.reordering : ''}`} aria-label="Exercises">
        {ids.map((id, index) => {
          const linked = index < ids.length - 1 && supersets.has(id);
          const linkedFrom = index > 0 && supersets.has(ids[index - 1]!);
          const dragged = drag?.id === id;
          return (
            <li
              key={id}
              className={`${form.item} ${dragged ? styles.dragged : ''}`}
              data-superset={linked || linkedFrom || undefined}
              data-task-id={id}
              data-drop={markerOf(id)}
              style={dragged ? { transform: `translateY(${drag.dy}px)` } : undefined}
            >
              <div className={form.row}>
                <span className={form.name}>{nameOf(id)}</span>
                <IconButton label="Remove" icon={<X />} className={form.button} onClick={() => onRemove(index)} />
                <button
                  type="button"
                  className={styles.handle}
                  data-handle
                  aria-label={`Move ${nameOf(id)}`}
                  aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
                  onPointerDown={(e) => lift(e, id)}
                  onKeyDown={(e) => onHandleKey(e, id)}
                >
                  <GripVertical aria-hidden="true" />
                </button>
              </div>
              <div className={styles.details}>{children(id, index)}</div>
            </li>
          );
        })}
      </ul>
      <div className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  );
}
