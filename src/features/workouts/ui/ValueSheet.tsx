import { Delete } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../core/ui/components/Button.tsx';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import type { Picture } from '../domain/equipment.ts';
import { EquipmentPicture } from './EquipmentPicture.tsx';
import styles from './ValueSheet.module.css';

/** What the sheet is typing: `added` is a bodyweight set's added weight, negative for assistance. */
export type ValueField = 'weight' | 'added' | 'reps' | 'distance' | 'duration';

const STEPS = [-5, -2.5, 2.5, 5];

/** The extra key beside 0: a decimal point, a minus sign or a colon. */
const EXTRA: Record<ValueField, string[]> = { weight: ['.'], added: ['.', '−'], reps: [], distance: ['.'], duration: [':'] };

const number = (text: string) => Number(text.replace(',', '.').replace('−', '-')) || 0;

/** The value after a key; the first key replaces the value the sheet opened with. */
function press(value: string, key: string, fresh: boolean): string {
  if (key === '−') {
    if (fresh) return '-';
    return value.startsWith('-') ? value.slice(1) : `-${value}`;
  }
  const from = fresh ? '' : value;
  if (key === '.') return from.includes('.') ? from : `${from === '' || from === '-' ? `${from}0` : from}.`;
  return from + key;
}

export interface ValueSheetProps {
  title: string;
  field: ValueField;
  unit: string;
  initial: string;
  /** The picture of a typed weight (see openspec workouts, "Equipment pictures"); null for none. */
  picture?: (weight: number) => Picture | null;
  onApply: (value: string) => void;
  /** "Same for all sets"; left out where there is only one set to change. */
  onSameForAll?: (value: string) => void;
  onClose: () => void;
}

/** A value typed on Orbit's own keypad instead of the phone's keyboard. */
export function ValueSheet({ title, field, unit, initial, picture, onApply, onSameForAll, onClose }: ValueSheetProps) {
  const [value, setValue] = useState(initial);
  const [fresh, setFresh] = useState(true);
  const weight = field === 'weight' || field === 'added';
  const shown = `${field === 'added' && number(value) > 0 ? '+' : ''}${value.replace('-', '−')}`;
  const drawn = picture?.(number(value)) ?? null;
  const apply = (take: (v: string) => void) => {
    take(value);
    onClose();
  };
  const type = (key: string) => {
    setValue((v) => press(v, key, fresh));
    setFresh(false);
  };
  const step = (delta: number) => {
    const next = Math.round((number(value) + delta) * 1000) / 1000;
    setValue(String(field === 'weight' ? Math.max(0, next) : next));
    setFresh(true);
  };
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ...(EXTRA[field].length > 0 ? EXTRA[field].slice(0, 1) : ['']), '0'];

  return (
    <Sheet title={title} onClose={onClose} onSave={() => apply(onApply)} saveLabel="OK" guard={false}>
      <output className={styles.value} aria-label="Value">
        <span className={styles.number}>{shown || '–'}</span>
        {unit && <span className={styles.unit}>{unit}</span>}
      </output>
      {drawn && <EquipmentPicture picture={drawn} />}
      {weight && (
        <div className={styles.steps}>
          {STEPS.map((delta) => (
            <Button key={delta} onClick={() => step(delta)} className={styles.step}>
              {delta > 0 ? `+${delta}` : `−${-delta}`}
            </Button>
          ))}
        </div>
      )}
      <div className={styles.keypad} role="group" aria-label="Keypad">
        {keys.map((key) => (key === '' ? <span key="none" /> : <button key={key} type="button" className={styles.key} onClick={() => type(key)}>{key}</button>))}
        <button
          type="button"
          className={styles.key}
          aria-label="Delete digit"
          onClick={() => {
            setValue((v) => (fresh ? '' : v.slice(0, -1)));
            setFresh(false);
          }}
        >
          <Delete aria-hidden="true" />
        </button>
        {EXTRA[field].slice(1).map((key) => (
          <button key={key} type="button" className={`${styles.key} ${styles.wide}`} aria-label="Minus (assistance)" onClick={() => type(key)}>
            {key}
          </button>
        ))}
      </div>
      {onSameForAll && (
        <Button onClick={() => apply(onSameForAll)} className={styles.same}>
          Same for all sets
        </Button>
      )}
    </Sheet>
  );
}
