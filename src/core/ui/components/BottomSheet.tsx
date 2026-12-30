import { useLayoutEffect, useRef, type ReactNode, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { useBackLayer } from '../back-layers.ts';
import styles from './BottomSheet.module.css';
import { useDragToClose } from './useDragToClose.ts';

export interface BottomSheetProps {
  /** Accessible name of the sheet. */
  label: string;
  /** Shown above the content. */
  title?: ReactNode;
  /** A tap on the scrim, dragging the sheet down, Back or Escape. */
  onClose: () => void;
  children: ReactNode;
}

/** Events of the sheet stay in it: React bubbles them through portals to an outer sheet or a clickable row. */
const keep = (event: SyntheticEvent) => event.stopPropagation();

/**
 * A modal sheet from the bottom edge, as high as its content, above the on-screen keyboard. For menus and pickers
 * on the phone; also inside another dialog. Render it only while it is open.
 */
export function BottomSheet({ label, title, onClose, children }: BottomSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const drag = useDragToClose(onClose);
  useBackLayer(true, onClose);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    // Not the first control: a focus ring would light up on a sheet opened by touch.
    panel.current?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-label={label}
      onCancel={(event) => {
        event.stopPropagation();
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        event.stopPropagation();
        // A click on the dialog element itself is a click on the scrim.
        if (event.target === event.currentTarget) onClose();
      }}
      onPointerDown={keep}
      onSubmit={keep}
    >
      <div ref={panel} className={styles.panel} tabIndex={-1}>
        <div className={styles.top} {...drag}>
          <div className={styles.grab} aria-hidden="true" />
          {title && <h2 className={styles.title}>{title}</h2>}
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </dialog>,
    document.body,
  );
}
