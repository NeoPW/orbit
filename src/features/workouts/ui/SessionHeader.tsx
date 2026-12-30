import { EllipsisVertical, Flag, List, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { localToday } from '../../../core/dates/deadline.ts';
import { useFormatDate } from '../../../core/dates/useFormatDate.ts';
import { useNow } from '../../../core/dates/today.ts';
import { Button, IconButton } from '../../../core/ui/components/Button.tsx';
import { Menu } from '../../../core/ui/components/Menu.tsx';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { TextField } from '../../../core/ui/components/TextField.tsx';
import { renameSession, type WorkoutSession } from '../data/sessions-repository.ts';
import { formatSetDuration } from '../domain/sessions.ts';
import styles from './SessionScreen.module.css';

const clock = () => new Date();

/** The running time as `m:ss` or `h:mm:ss`, counting every second. */
function LiveClock({ startedAt }: { startedAt: string }) {
  const now = useNow(1000);
  const seconds = Math.max(0, Math.floor((now.getTime() - new Date(startedAt).getTime()) / 1000));
  return (
    <span aria-label={`Running for ${formatSetDuration(seconds)}`}>
      {formatSetDuration(seconds)}
    </span>
  );
}

/** Renames the session; an empty name is not saved. */
function RenameSheet({ session, onClose }: { session: WorkoutSession; onClose: () => void }) {
  const { db } = useServices();
  const [name, setName] = useState(session.name);
  return (
    <Sheet
      title="Rename workout"
      onClose={onClose}
      onSave={() => {
        if (name.trim() !== '') void renameSession(db, clock, session.id, name);
        onClose();
      }}
    >
      <TextField label="Name" value={name} autoFocus onChange={(e) => setName(e.target.value)} />
    </Sheet>
  );
}

export interface SessionHeaderProps {
  session: WorkoutSession;
  /** Logged against planned work sets; the count is left out without any planned. */
  progress: { logged: number; planned: number };
  /** In the focus view: back to the exercise list. */
  onList?: () => void;
  onFinish: () => void;
  onDiscard: () => void;
  onDelete: () => void;
  onDone: () => void;
}

/**
 * The session's header, kept at the top while scrolling: its name (tap to rename) and, while it runs, the live time,
 * Finish and Discard in the menu; a finished session shows its date, Done and Delete in the menu.
 */
export function SessionHeader({ session, progress, onList, onFinish, onDiscard, onDelete, onDone }: SessionHeaderProps) {
  const [renaming, setRenaming] = useState(false);
  const formatDate = useFormatDate();
  const running = session.endedAt === null;
  return (
    <header className={styles.header}>
      {onList && <IconButton label="All exercises" tooltip="none" icon={<List />} className={styles.touch} onClick={onList} />}
      <button type="button" className={styles.headerName} onClick={() => setRenaming(true)} aria-label={`Rename ${session.name}`}>
        <span className={styles.headerTitle}>{session.name}</span>
        <span className={styles.clock}>
          {running ? <LiveClock startedAt={session.startedAt} /> : formatDate(localToday(new Date(session.startedAt)))}
          {progress.planned > 0 && ` · ${progress.logged} of ${progress.planned} sets`}
        </span>
      </button>
      {running ? (
        <Button variant="primary" icon={<Flag />} onClick={onFinish} className={styles.touch}>
          Finish
        </Button>
      ) : (
        <Button onClick={onDone} className={styles.touch}>
          Done
        </Button>
      )}
      <Menu
        label="Workout"
        trigger={(props) => <IconButton label="More" tooltip="none" icon={<EllipsisVertical />} className={styles.touch} {...props} />}
        items={running ? [{ label: 'Discard', icon: <Trash2 />, danger: true, onSelect: onDiscard }] : [{ label: 'Delete', icon: <Trash2 />, danger: true, onSelect: onDelete }]}
      />
      {renaming && <RenameSheet session={session} onClose={() => setRenaming(false)} />}
    </header>
  );
}
