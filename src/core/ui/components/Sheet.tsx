import { X } from 'lucide-react';
import { useCallback, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useBackLayer } from '../back-layers.ts';
import { useIsPhone } from '../useIsPhone.ts';
import { Button, IconButton } from './Button.tsx';
import { ConfirmDialog } from './ConfirmDialog.tsx';
import { FormContext } from './form-context.ts';
import styles from './Sheet.module.css';
import { useDragToClose } from './useDragToClose.ts';

export interface SheetProps {
  title: string;
  /** Closing without saving: the close button, Escape, Back, a click beside the sheet or dragging it down. The changes are discarded. */
  onClose: () => void;
  /** Save, also by Enter in a single-line field. The caller closes the sheet when saving succeeded. Without it the sheet has no Save button (a sheet that acts on a tap). */
  onSave?: () => void;
  /** Shown only when editing. */
  onDelete?: () => void;
  saveLabel?: string;
  saveDisabled?: boolean;
  /** On the phone, ask before closing discards changed fields. On for a sheet with Save; off for pickers and keypads. */
  guard?: boolean;
  /** Changes the sheet cannot see itself (for example a reordered list); either counts. */
  dirty?: boolean;
  /** Starts in the first field. Off where the on-screen keyboard would cover what the sheet asks. */
  autoFocus?: boolean;
  /** No header and no footer; the content brings its own buttons, and `title` only names the sheet. */
  bare?: boolean;
  children: ReactNode;
}

/**
 * A form in a side sheet, on the phone in a bottom sheet. Render it only while it is open: unmounting drops
 * the children's state, so closing without saving discards the changes.
 */
export function Sheet({
  title,
  onClose,
  onSave,
  onDelete,
  saveLabel = 'Save',
  saveDisabled = false,
  guard,
  dirty = false,
  autoFocus = true,
  bare = false,
  children,
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const isPhone = useIsPhone();
  const guarded = isPhone && (guard ?? onSave !== undefined);
  const touched = useRef(false);
  const [asking, setAsking] = useState(false);
  const changed = useCallback(() => {
    touched.current = true;
  }, []);
  const submits = onSave !== undefined;
  const form = useMemo(() => ({ changed, enterKeyHint: submits ? ('done' as const) : undefined }), [changed, submits]);

  const asks = () => guarded && (touched.current || dirty);
  /** Every way of closing without saving ends here. */
  function requestClose() {
    if (asks()) setAsking(true);
    else onClose();
  }
  const drag = useDragToClose(requestClose, asks);
  useBackLayer(true, requestClose);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    // showModal() focuses the first focusable element (the close button); a form starts in its first field.
    if (autoFocus) dialog.querySelector<HTMLElement>(`.${styles.body} :is(input, textarea, select)`)?.focus();
    // Not the close button either: a focus ring would light up.
    else dialog.querySelector<HTMLElement>('form')?.focus({ preventScroll: true });
    return () => dialog.close();
    // Only on opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    // React bubbles a nested form's submit up to here.
    if (event.target !== event.currentTarget) return;
    if (!saveDisabled) onSave?.();
  }

  return (
    <>
      <dialog
        ref={ref}
        className={styles.sheet}
        aria-label={title}
        onCancel={(event) => {
          // React bubbles a nested dialog's cancel up to here.
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          requestClose();
        }}
        onClick={(event) => {
          // A click on the dialog element itself is a click on the backdrop beside the panel.
          if (event.target === event.currentTarget) requestClose();
        }}
      >
        <form
          data-ui="sheet"
          className={styles.panel}
          tabIndex={autoFocus ? undefined : -1}
          onSubmit={submit}
          onChange={(event) => {
            const field = event.target as Element;
            // Not a nested form's field, and not one that saves at once.
            if (field.closest('form') === event.currentTarget && !field.closest('[data-saved-at-once]')) changed();
          }}
          noValidate
        >
          <div className={bare ? `${styles.top} ${styles.bare}` : styles.top} {...(isPhone ? drag : {})}>
            <div className={styles.grab} aria-hidden="true" />
            {!bare && (
              <header className={styles.header}>
                <h2>{title}</h2>
                <IconButton label="Close" icon={<X />} tooltip="none" onClick={requestClose} />
              </header>
            )}
          </div>
          <FormContext.Provider value={form}>
            <div className={styles.body}>{children}</div>
          </FormContext.Provider>
          {!bare && (onDelete || onSave) && (
            <footer className={styles.footer}>
              {onDelete && (
                <Button variant="danger" onClick={onDelete}>
                  Delete
                </Button>
              )}
              {onSave && (
                <Button type="submit" variant="primary" disabled={saveDisabled} className={styles.save}>
                  {saveLabel}
                </Button>
              )}
            </footer>
          )}
        </form>
      </dialog>
      {asking && (
        <ConfirmDialog
          title="Discard changes?"
          text="What you changed here is not saved."
          confirmLabel="Discard"
          danger
          onCancel={() => setAsking(false)}
          onConfirm={onClose}
        />
      )}
    </>
  );
}
