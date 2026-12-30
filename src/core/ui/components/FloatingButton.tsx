import type { ReactNode } from 'react';
import styles from './FloatingButton.module.css';

export interface FloatingButtonProps {
  /** Accessible name. */
  label: string;
  icon: ReactNode;
  onClick: () => void;
}

/**
 * The phone's main action of a screen, at the bottom right above the navigation. Render it last on the screen: it
 * sticks to the bottom of the scroll area (`data-dock`, see Shell) and its own height keeps the last row clear of it.
 * Sticky rather than fixed, so the screen transition's transform does not move it.
 */
export function FloatingButton({ label, icon, onClick }: FloatingButtonProps) {
  return (
    <div className={styles.dock} data-dock>
      <button type="button" className={styles.button} aria-label={label} onClick={onClick}>
        {icon}
      </button>
    </div>
  );
}
