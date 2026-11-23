import { useId, type CSSProperties } from 'react';
import { HUE_STEP, formatHue, hueOf, itemColor, parseHue, type HueLevel } from '../colors.ts';
import { SegmentedControl } from './SegmentedControl.tsx';
import fieldStyles from './TextField.module.css';
import styles from './ColorPicker.module.css';

export interface ColorPickerProps {
  /** The field's label (also names the hue slider). */
  label: string;
  /** The stored colour: a hue value, or an older slot or fixed colour (shown until a hue is picked). */
  value: string;
  onChange: (value: string) => void;
  /** Stored colours of the other items in use, marked on the strip by their hue. */
  marks?: readonly (string | null | undefined)[];
}

const LEVELS: { value: HueLevel; label: string }[] = [
  { value: 'regular', label: 'Regular' },
  { value: 'deep', label: 'Deep' },
];

const MAX_HUE = 360 - HUE_STEP;

/** The strip's gradient for a level: explicit stops every 30 degrees (hue interpolation is not reliable everywhere). */
function strip(level: HueLevel): string {
  const stops = Array.from({ length: 13 }, (_, i) => `${itemColor(formatHue({ hue: (i * 30) % 360, level }))} ${((i * 30) / 360) * 100}%`);
  return `linear-gradient(to right, ${stops.join(', ')})`;
}

/** A colour as a hue on a strip and a level (regular or deep), with a preview and ticks for the hues in use. */
export function ColorPicker({ label, value, onChange, marks = [] }: ColorPickerProps) {
  const id = useId();
  const hue = parseHue(value);
  const level = hue?.level ?? 'regular';
  const current = hue?.hue ?? hueOf(value) ?? 0;
  const ticks = [...new Set(marks.map(hueOf).filter((h): h is number => h !== null))];
  const pick = (next: { hue?: number; level?: HueLevel }) => onChange(formatHue({ hue: next.hue ?? current, level: next.level ?? level }));
  return (
    <div className={`${fieldStyles.field} ${styles.picker}`} style={{ '--swatch-color': itemColor(value) ?? 'transparent' } as CSSProperties}>
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
      </label>
      <div className={styles.row}>
        <span className={styles.preview} aria-hidden="true" />
        <div className={styles.strip} style={{ '--strip': strip(level) } as CSSProperties}>
          <span className={styles.track} aria-hidden="true" />
          {ticks.map((tick) => (
            <span key={tick} className={styles.mark} style={{ '--at': tick / MAX_HUE } as CSSProperties} aria-hidden="true" />
          ))}
          <input
            type="range"
            id={id}
            className={styles.range}
            aria-valuetext={`Hue ${current}, ${level}`}
            min={0}
            max={MAX_HUE}
            step={HUE_STEP}
            value={current}
            onChange={(e) => pick({ hue: Number(e.target.value) })}
          />
        </div>
      </div>
      <SegmentedControl label={`${label} level`} options={LEVELS} value={hue ? level : null} onChange={(next) => pick({ level: next })} />
    </div>
  );
}
