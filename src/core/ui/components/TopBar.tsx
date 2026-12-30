import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Route } from '../../routing/routes.ts';
import { goBack } from '../../routing/useRoute.ts';
import { useIsPhone } from '../useIsPhone.ts';
import { IconButton } from './Button.tsx';
import styles from './TopBar.module.css';

export interface TopBarProps {
  title?: ReactNode;
  /** Where Back goes when the screen was opened directly. */
  fallback: Route;
  /** Buttons on the right. */
  actions?: ReactNode;
}

/** The top bar of a detail screen on the phone, kept at the top while scrolling; nothing on wide windows. */
export function TopBar({ title, fallback, actions }: TopBarProps) {
  const isPhone = useIsPhone();
  if (!isPhone) return null;
  return (
    <header className={styles.bar}>
      <IconButton label="Back" tooltip="none" icon={<ArrowLeft />} className={styles.back} onClick={() => goBack(fallback)} />
      <div className={styles.title}>{typeof title === 'string' ? <h1>{title}</h1> : title}</div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
