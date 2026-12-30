import { Clock } from 'lucide-react';
import { useContext, useState } from 'react';
import { formatTime, parseTime } from '../../dates/parse.ts';
import { useIsPhone } from '../useIsPhone.ts';
import { BottomSheet } from './BottomSheet.tsx';
import { Button } from './Button.tsx';
import { FormContext } from './form-context.ts';
import { ParsedTextField } from './ParsedTextField.tsx';
import { PickerButton } from './PickerButton.tsx';
import { TimeWheel } from './TimeWheel.tsx';
import fieldStyles from './Field.module.css';

export interface TimeFieldProps {
  label: string;
  /** `HH:mm`, or null when empty. */
  value: string | null;
  onChange: (value: string | null) => void;
  /** Called with false while the typed text is not a valid time. */
  onValidity?: (valid: boolean) => void;
  error?: string | null;
  /** An empty value is an error: the phone's picker does not offer to clear it. */
  required?: boolean;
}

/** The two wheels, starting at the value or else now. Mounted while the sheet is open. */
function Wheels({ value, required, onPick }: { value: string | null; required?: boolean; onPick: (time: string | null) => void }) {
  const [[hours, minutes], setTime] = useState<[number, number]>(() => {
    if (value) return value.split(':').map(Number) as [number, number];
    const now = new Date();
    return [now.getHours(), now.getMinutes()];
  });

  return (
    <>
      <div className={fieldStyles.wheels}>
        <TimeWheel label="Hours" count={24} value={hours} onChange={(h) => setTime(([, m]) => [h, m])} />
        <span aria-hidden="true">:</span>
        <TimeWheel label="Minutes" count={60} value={minutes} onChange={(m) => setTime(([h]) => [h, m])} />
      </div>
      <div className={fieldStyles.wheelActions}>
        {value && !required && (
          <Button variant="secondary" onClick={() => onPick(null)}>
            Clear
          </Button>
        )}
        <Button variant="primary" onClick={() => onPick(formatTime(hours, minutes))}>
          Set
        </Button>
      </div>
    </>
  );
}

/** The phone's field: a button showing the time, with hour and minute wheels in a bottom sheet. */
function PhoneTimeField({ label, value, onChange, onValidity, error, required }: TimeFieldProps) {
  const [open, setOpen] = useState(false);
  const form = useContext(FormContext);

  function pick(time: string | null) {
    if (time !== value) form.changed();
    onValidity?.(true);
    onChange(time);
    setOpen(false);
  }

  return (
    <PickerButton label={label} text={value ?? 'No time'} icon={<Clock aria-hidden="true" />} error={error} open={open} onClick={() => setOpen(true)}>
      {open && (
        <BottomSheet label={label} title={label} onClose={() => setOpen(false)}>
          <Wheels value={value} required={required} onPick={pick} />
        </BottomSheet>
      )}
    </PickerButton>
  );
}

/**
 * A time field: typed as `HH:mm` (the browsers' native time inputs show neither our format nor a usable picker), on
 * the phone picked from wheels in a bottom sheet.
 */
export function TimeField(props: TimeFieldProps) {
  const isPhone = useIsPhone();
  if (isPhone) return <PhoneTimeField {...props} />;
  const { label, value, onChange, onValidity, error } = props;
  return (
    <ParsedTextField
      label={label}
      value={value}
      format={(v) => v}
      parse={parseTime}
      placeholder="HH:mm"
      onChange={onChange}
      onValidity={onValidity}
      error={error}
    />
  );
}
