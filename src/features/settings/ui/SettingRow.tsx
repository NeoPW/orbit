import { useId, type ReactNode } from 'react';
import fieldStyles from '../../../core/ui/components/Field.module.css';
import styles from './PhoneSettings.module.css';

/** A small heading and its rows, as in Android's settings. */
export function SettingGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className={styles.heading}>{title}</h2>
      <div className={styles.list}>{children}</div>
    </section>
  );
}

interface RowText {
  label: string;
  /** One line below the label. */
  description?: ReactNode;
}

function Text({ label, description, descriptionId }: RowText & { descriptionId?: string }) {
  return (
    <span className={styles.text}>
      <span>{label}</span>
      {description && (
        <span id={descriptionId} className={styles.description}>
          {description}
        </span>
      )}
    </span>
  );
}

/** A row that is tappable as a whole, with its current value at the right. */
export function SettingRow({
  label,
  description,
  value,
  disabled,
  onClick,
}: RowText & { value?: ReactNode; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" className={styles.row} disabled={disabled} onClick={onClick}>
      <Text label={label} description={description} />
      {value !== undefined && <span className={styles.value}>{value}</span>}
    </button>
  );
}

/** A row with a switch; a tap anywhere on it toggles. */
export function SwitchRow({ label, description, checked, onChange }: RowText & { checked: boolean; onChange: (on: boolean) => void }) {
  const id = useId();
  return (
    <label className={`${fieldStyles.toggle} ${styles.row}`}>
      <Text label={label} description={description} descriptionId={id} />
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        aria-describedby={description ? id : undefined}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span data-ui="switch" className={fieldStyles.track} aria-hidden="true" />
    </label>
  );
}
