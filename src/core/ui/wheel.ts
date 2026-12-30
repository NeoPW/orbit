/** Height of a row of a `TimeWheel` in CSS pixels. Keep in sync with TimeWheel.module.css. */
export const ROW_HEIGHT = 44;

const PAGE = 5;

const clamp = (index: number, count: number) => Math.min(count - 1, Math.max(0, index));

/** The row in the middle of a wheel of `count` rows scrolled to `scrollTop`. */
export function wheelIndex(scrollTop: number, count: number): number {
  return clamp(Math.round(scrollTop / ROW_HEIGHT), count);
}

/** The scroll position that puts row `index` in the middle. */
export function wheelOffset(index: number): number {
  return index * ROW_HEIGHT;
}

/** The row a key moves to from `index`; null for a key the wheel leaves alone. */
export function keyIndex(key: string, index: number, count: number): number | null {
  const steps: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, PageUp: -PAGE, PageDown: PAGE, Home: -count, End: count };
  const step = steps[key];
  return step === undefined ? null : clamp(index + step, count);
}
