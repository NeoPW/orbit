import type { ReactNode } from 'react';
import type { TimerView } from '../../timer/data/timer-view.ts';
import type { ActiveProjectItem, TodoItem } from '../data/home-queries.ts';

/** The blocks of Home with their behaviour (keys, dragging, sheets), for the desktop and the phone layout to place. */
export interface HomeParts {
  header: ReactNode;
  focus: ReactNode;
  note: ReactNode;
  habits: ReactNode;
  todo: ReactNode;
  /** Null while nothing is done today. */
  done: ReactNode;
  data: { todo: TodoItem[]; projects: ActiveProjectItem[] };
  /** The focus session, running or paused. */
  session: TimerView | null;
  /** Local date, `yyyy-mm-dd`. */
  today: string;
}
