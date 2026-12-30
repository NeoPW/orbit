import { CalendarDays, Check } from 'lucide-react';
import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { tapFeedback } from '../../../core/ui/haptics.ts';
import type { Task } from '../data/tasks-repository.ts';
import { lockAxis, pastThreshold, startsAtEdge, swipeOutcome, type SwipeAxis, type SwipeDirection } from '../domain/swipe.ts';
import { DueSheet } from './DueSheet.tsx';
import styles from './SwipeRow.module.css';
import { useCompleteTask } from './useCompleteTask.ts';

/** The last stretch of a gesture that its release speed is taken over, in milliseconds. */
const SPEED_WINDOW = 100;

interface Gesture {
  pointerId: number;
  x: number;
  y: number;
  width: number;
  axis: SwipeAxis;
  samples: { x: number; t: number }[];
  /** The threshold's tick has been given. */
  ticked: boolean;
}

interface Position {
  offset: number;
  /** The action shown behind the row. */
  side: SwipeDirection;
  /** A finger is moving the row, so it follows without a transition. */
  held: boolean;
}

/**
 * A task row on the phone that can be swiped: right completes the task, left opens the sheet to change its date.
 * A scroll, a touch at a screen edge (Back) or a picked up row (which captures the pointer) leaves it alone.
 */
export function SwipeRow({ task, children }: { task: Task; children: ReactNode }) {
  const complete = useCompleteTask();
  const [position, setPosition] = useState<Position>({ offset: 0, side: 'right', held: false });
  const [dating, setDating] = useState(false);
  const gesture = useRef<Gesture | null>(null);
  const swiped = useRef(false);
  const completing = useRef(false);

  const rest = () => setPosition((p) => ({ ...p, offset: 0, held: false }));

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    swiped.current = false;
    gesture.current = null;
    if (completing.current || !event.isPrimary || event.button !== 0 || startsAtEdge(event.clientX, window.innerWidth)) return;
    gesture.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      width: event.currentTarget.offsetWidth,
      axis: 'pending',
      samples: [{ x: event.clientX, t: event.timeStamp }],
      ticked: false,
    };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.pointerId !== event.pointerId) return;
    // Released outside the row before it became a swipe (mouse).
    if (event.buttons === 0) {
      gesture.current = null;
      return;
    }
    const dx = event.clientX - g.x;
    if (g.axis === 'pending') {
      g.axis = lockAxis(dx, event.clientY - g.y);
      if (g.axis === 'vertical') gesture.current = null;
      if (g.axis !== 'horizontal') return;
      swiped.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    g.samples.push({ x: event.clientX, t: event.timeStamp });
    // Keep one sample from before the window, to measure the speed from.
    while (g.samples.length > 2 && g.samples[1]!.t < event.timeStamp - SPEED_WINDOW) g.samples.shift();
    if (!g.ticked && pastThreshold(dx, g.width)) {
      g.ticked = true;
      tapFeedback();
    }
    setPosition((p) => ({ offset: dx, side: dx > 0 ? 'right' : dx < 0 ? 'left' : p.side, held: true }));
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.pointerId !== event.pointerId) return;
    gesture.current = null;
    if (g.axis !== 'horizontal') return;
    const dx = event.clientX - g.x;
    const recent = g.samples.find((s) => s.t >= event.timeStamp - SPEED_WINDOW);
    // No movement lately: the finger rested before letting go.
    const speed = recent ? (event.clientX - recent.x) / Math.max(event.timeStamp - recent.t, 16) : 0;
    const outcome = swipeOutcome(dx, g.width, speed);
    if (outcome !== 'right') {
      rest();
      if (outcome === 'left') setDating(true);
      return;
    }
    completing.current = true;
    setPosition({ offset: g.width, side: 'right', held: false });
    const back = () => {
      completing.current = false;
      rest();
    };
    // A completed task's row leaves the list; it returns when the next-step prompt is cancelled.
    void complete(task).then((done) => {
      if (!done) back();
    }, back);
  }

  function onPointerCancel() {
    if (!gesture.current) return;
    gesture.current = null;
    rest();
  }

  const moving = position.offset !== 0;
  return (
    <>
      <div
        className={styles.swipe}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        // A swipe is not a click on what it started on.
        onClickCapture={(event) => {
          if (!swiped.current) return;
          swiped.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <div className={`${styles.behind} ${position.side === 'right' ? styles.done : styles.date} ${moving ? styles.shown : ''}`} aria-hidden="true">
          {position.side === 'right' ? <Check /> : <CalendarDays />}
          {position.side === 'right' ? 'Done' : 'Date'}
        </div>
        <div
          className={`${styles.content} ${moving ? styles.moving : ''} ${position.held ? styles.held : ''}`}
          style={moving ? { translate: `${position.offset}px 0` } : undefined}
        >
          {children}
        </div>
      </div>
      {/* Outside the swiped element, so that the sheet's events (which bubble through its portal) stay clear of it. */}
      {dating && <DueSheet task={task} onClose={() => setDating(false)} />}
    </>
  );
}
