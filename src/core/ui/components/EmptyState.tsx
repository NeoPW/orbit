import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './EmptyState.module.css';

export interface EmptyStateProps {
  icon: LucideIcon;
  /** One short line without a period. */
  text: string;
  /** The action that fills the section, usually a Button. */
  action?: ReactNode;
  /** Without the frame and the icon, for a section without a card. */
  plain?: boolean;
}

export function EmptyState({ icon: Icon, text, action, plain = false }: EmptyStateProps) {
  return (
    <div data-ui="empty-state" className={plain ? styles.plain : styles.empty}>
      {!plain && <Icon className={styles.icon} aria-hidden="true" />}
      <p className={styles.text}>{text}</p>
      {action}
    </div>
  );
}
