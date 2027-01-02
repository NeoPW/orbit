import { CalendarDays } from 'lucide-react';
import { useContext, useRef, useState, type RefObject } from 'react';
import { formatDate } from '../../dates/format.ts';
import { parseDate } from '../../dates/parse.ts';
import { addDays, useToday } from '../../dates/today.ts';
import { useFormatDate } from '../../dates/useFormatDate.ts';
import { useIsPhone } from '../useIsPhone.ts';
import { BottomSheet } from './BottomSheet.tsx';
import { Button, IconButton } from './Button.tsx';
import { Calendar } from './Calendar.tsx';
import { FormContext } from './form-context.ts';
import { ParsedTextField } from './ParsedTextField.tsx';
import { PickerButton } from './PickerButton.tsx';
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
  /** An empty value is an error: the phone's picker does not offer to clear it. */
  required?: boolean;
  /** For a day that is over: the phone's shortcuts offer yesterday, not tomorrow. */
  past?: boolean;
}

function CalendarPopover({ value, onPick, onClose, anchor }: { value: string | null; onPick: (date: string) => void; onClose: () => void; anchor: RefObject<HTMLElement | null> }) {
  const popup = useRef<HTMLDivElement>(null);
  usePopoverPlacement(true, anchor, popup);
  useOutsidePress(true, [popup, anchor], onClose);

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

/** The phone's field: a button showing the date, with the calendar and shortcuts in a bottom sheet. */
function PhoneDateField({ label, value, onChange, onValidity, error, required, past }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const form = useContext(FormContext);
  const today = useToday();
  const format = useFormatDate();

  function pick(date: string | null) {
    if (date !== value) form.changed();
    onValidity?.(true);
    onChange(date);
    setOpen(false);
  }

  return (
    <PickerButton label={label} text={value ? format(value) : 'No date'} icon={<CalendarDays aria-hidden="true" />} error={error} open={open} onClick={() => setOpen(true)}>
      {open && (
        <BottomSheet label="Calendar" title={label} onClose={() => setOpen(false)}>
          <div className={fieldStyles.shortcuts}>
            <Button variant="secondary" onClick={() => pick(today)}>
              Today
            </Button>
            <Button variant="secondary" onClick={() => pick(addDays(today, past ? -1 : 1))}>
              {past ? 'Yesterday' : 'Tomorrow'}
            </Button>
            {value && !required && (
              <Button variant="secondary" onClick={() => pick(null)}>
                No date
              </Button>
            )}
          </div>
          <Calendar value={value} onPick={pick} />
        </BottomSheet>
      )}
    </PickerButton>
  );
}

/** A text field for a date as `dd-mm-yyyy` with a small calendar to pick from. */
function TypedDateField({ label, value, onChange, onValidity, error }: DateFieldProps) {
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

/** A date field: typed with a calendar beside it, on the phone picked from a bottom sheet. */
export function DateField(props: DateFieldProps) {
  return useIsPhone() ? <PhoneDateField {...props} /> : <TypedDateField {...props} />;
}
