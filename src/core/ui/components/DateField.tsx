import { CalendarDays } from 'lucide-react';
import { useContext, useRef, useState, type RefObject } from 'react';
import { formatDate } from '../../dates/format.ts';
import { parseDate } from '../../dates/parse.ts';
import { useIsPhone } from '../useIsPhone.ts';
import { BottomSheet } from './BottomSheet.tsx';
import { IconButton } from './Button.tsx';
import { Calendar } from './Calendar.tsx';
import { FormContext } from './form-context.ts';
import { ParsedTextField } from './ParsedTextField.tsx';
import { useOutsidePress, usePopoverPlacement } from './popover.ts';
import fieldStyles from './Field.module.css';

export interface DateFieldProps {
  label: string;
  /** `yyyy-mm-dd`, or null when empty. */
  value: string | null;
  onChange: (value: string | null) => void;
  /** Called with false while the typed text is not a valid date. */
  onValidity?: (valid: boolean) => void;
  error?: string | null;
}

function CalendarPopover({ value, onPick, onClose, anchor }: { value: string | null; onPick: (date: string) => void; onClose: () => void; anchor: RefObject<HTMLElement | null> }) {
  const popup = useRef<HTMLDivElement>(null);
  const isPhone = useIsPhone();
  usePopoverPlacement(!isPhone, anchor, popup);
  useOutsidePress(!isPhone, [popup, anchor], onClose);

  if (isPhone) {
    return (
      <BottomSheet label="Calendar" onClose={onClose}>
        <Calendar value={value} onPick={onPick} />
      </BottomSheet>
    );
  }
  return (
    <Calendar
      ref={popup}
      className={fieldStyles.calendar}
      role="dialog"
      aria-label="Calendar"
      value={value}
      onPick={onPick}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
    />
  );
}

/** A text field for a date as `dd-mm-yyyy` with a small calendar to pick from. */
export function DateField({ label, value, onChange, onValidity, error }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const form = useContext(FormContext);

  return (
    <ParsedTextField
        label={label}
        value={value}
        format={formatDate}
        parse={parseDate}
        placeholder="dd-mm-yyyy"
        onChange={onChange}
        onValidity={onValidity}
        error={error}
        adornment={
          <span ref={anchor} className={fieldStyles.anchorButton}>
            <IconButton label="Pick from calendar" icon={<CalendarDays />} tooltip="none" onClick={() => setOpen(!open)} aria-expanded={open} />
            {open && (
              <CalendarPopover
                anchor={anchor}
                value={value}
                onClose={() => setOpen(false)}
                onPick={(date) => {
                  if (date !== value) form.changed();
                  onValidity?.(true);
                  onChange(date);
                  setOpen(false);
                }}
              />
            )}
          </span>
        }
    />
  );
}
