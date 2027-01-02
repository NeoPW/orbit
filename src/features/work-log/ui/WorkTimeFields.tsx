import { TimeField } from '../../../core/ui/components/TimeField.tsx';
import { formatDuration } from '../domain/work-log.ts';
import styles from './WorkTimeFields.module.css';

export interface WorkTimeFieldsProps {
  start: string | null;
  end: string | null;
  onStart: (value: string | null) => void;
  onEnd: (value: string | null) => void;
  onStartValidity: (valid: boolean) => void;
  onEndValidity: (valid: boolean) => void;
  startError?: string;
  endError?: string;
  /** The length of the work, shown below the fields; null while there is none. */
  minutes: number | null;
}

/** When the work started and ended, side by side, with its length below. */
export function WorkTimeFields(props: WorkTimeFieldsProps) {
  return (
    <div>
      <div className={styles.fields}>
        <TimeField label="Start" value={props.start} onChange={props.onStart} onValidity={props.onStartValidity} error={props.startError} />
        <TimeField label="End" value={props.end} onChange={props.onEnd} onValidity={props.onEndValidity} error={props.endError} />
      </div>
      <p className={styles.length} role="status" aria-label="Length">
        {props.minutes !== null && formatDuration(props.minutes)}
      </p>
    </div>
  );
}
