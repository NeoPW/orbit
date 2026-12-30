import { useId, type ReactNode } from 'react';
import fieldStyles from './Field.module.css';
import styles from './TextField.module.css';

export interface PickerButtonProps {
  label: string;
  /** The chosen value as it reads, or that there is none. */
  text: string;
  icon: ReactNode;
  error?: string | null;
  /** Whether its picker is open. */
  open: boolean;
  onClick: () => void;
  /** The picker. */
  children: ReactNode;
}

/** A field on the phone that looks like a text field and opens a picker. */
export function PickerButton({ label, text, icon, error, open, onClick, children }: PickerButtonProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const errorId = `${id}-error`;
  return (
    <div className={styles.field}>
      <label id={labelId} htmlFor={id} className={styles.label}>
        {label}
      </label>
      <button
        id={id}
        type="button"
        className={`${styles.control} ${fieldStyles.picker}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        // The label alone would hide the value from a screen reader.
        aria-labelledby={`${labelId} ${valueId}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onClick={onClick}
      >
        <span id={valueId}>{text}</span>
        {icon}
      </button>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
      {children}
    </div>
  );
}
