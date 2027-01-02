import { FlaskConical } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { ExperimentChooser } from './ExperimentChooser.tsx';
import styles from './ExperimentSwitcher.module.css';

/** A flask in the corner of every desktop screen: compares the experiments on the screen they change. */
export function ExperimentSwitcher() {
  const details = useRef<HTMLDetailsElement>(null);

  // A click beside the panel closes it, as does Esc inside it.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (details.current?.open && !details.current.contains(event.target as Node)) details.current.open = false;
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  return (
    <details
      ref={details}
      className={styles.switcher}
      data-ui="experiment-switcher"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !details.current?.open) return;
        event.stopPropagation();
        details.current.open = false;
        details.current.querySelector('summary')?.focus();
      }}
    >
      <summary className={styles.button} aria-label="Design experiments" title="Design experiments">
        <FlaskConical aria-hidden="true" />
      </summary>
      <div className={styles.panel}>
        <ExperimentChooser />
      </div>
    </details>
  );
}
