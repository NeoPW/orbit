// What the value sheet draws for a weight (see openspec workouts: plates, dumbbells, weight stack and comparison).

import type { Equipment, ExerciseKind } from '../../../core/db/schema.ts';

const EPSILON = 1e-9;

const round = (n: number) => Math.round(n * 1000) / 1000;

export const PLATE_SIZES = [25, 20, 15, 10, 5, 2.5, 1.25] as const;

/** The plates on each side, largest first; null when the weight is below the bar or the plates cannot make it. */
export function platesPerSide(weight: number, bar: number): number[] | null {
  let side = (weight - bar) / 2;
  if (side < -EPSILON) return null;
  const plates: number[] = [];
  for (const size of PLATE_SIZES) {
    while (side >= size - EPSILON) {
      plates.push(size);
      side -= size;
    }
  }
  return side < EPSILON ? plates : null;
}

export const DISC_SIZES = [10, 5, 2.5, 1.25] as const;
const MAX_DISCS = 4;

/** The discs of one side of a dumbbell, largest first: up to four, at least one. Only a picture, so it need not add up. */
export function dumbbellDiscs(weight: number): number[] {
  let side = weight / 2;
  const discs: number[] = [];
  for (const size of DISC_SIZES) {
    while (side >= size - EPSILON && discs.length < MAX_DISCS) {
      discs.push(size);
      side -= size;
    }
  }
  return discs.length > 0 ? discs : [DISC_SIZES.at(-1)!];
}

export const STACK_PLATES = 16;
/** Above this weight the stack's plates are 10 kg instead of 5 kg. */
const HEAVY_STACK_KG = 80;

export interface WeightStack {
  /** Each plate's weight in kg. */
  step: number;
  /** The plate the pin sits under, 1-based; 0 for no pin. */
  pin: number;
  /** Whether a remainder sits on top as an add-on plate. */
  addOn: boolean;
}

export function weightStack(weight: number): WeightStack {
  const step = weight > HEAVY_STACK_KG ? 10 : 5;
  const pin = Math.min(STACK_PLATES, Math.max(0, Math.floor(weight / step + EPSILON)));
  return { step, pin, addOn: weight - pin * step > EPSILON };
}

export type ThingKey = 'car' | 'motorbike' | 'panda' | 'washingMachine' | 'labrador' | 'microwave' | 'bike' | 'cat' | 'milk';

/** Things to compare a weight with, heaviest first. */
const THINGS: readonly { key: ThingKey; kg: number; one: string; many: string }[] = [
  { key: 'car', kg: 1200, one: 'car', many: 'cars' },
  { key: 'motorbike', kg: 200, one: 'motorbike', many: 'motorbikes' },
  { key: 'panda', kg: 100, one: 'giant panda', many: 'giant pandas' },
  { key: 'washingMachine', kg: 70, one: 'washing machine', many: 'washing machines' },
  { key: 'labrador', kg: 30, one: 'Labrador', many: 'Labradors' },
  { key: 'microwave', kg: 15, one: 'microwave', many: 'microwaves' },
  { key: 'bike', kg: 10, one: 'bike', many: 'bikes' },
  { key: 'cat', kg: 4.5, one: 'cat', many: 'cats' },
  { key: 'milk', kg: 1, one: 'milk carton', many: 'milk cartons' },
];

const MAX_ICONS = 8;

export interface Comparison {
  thing: ThingKey;
  /** Whole icons to draw. */
  icons: number;
  /** Whether a faded icon stands for the rest. */
  partial: boolean;
  /** "≈ 2.1 Labradors" */
  label: string;
}

/** The weight as the heaviest thing not heavier than it; null under 1 kg. */
export function comparison(weight: number): Comparison | null {
  const thing = THINGS.find((t) => weight >= t.kg - EPSILON);
  if (!thing) return null;
  const count = Math.round((weight / thing.kg) * 10) / 10;
  const icons = Math.min(MAX_ICONS, Math.floor(count));
  return { thing: thing.key, icons, partial: icons < MAX_ICONS && count - icons > EPSILON, label: `≈ ${count} ${count === 1 ? thing.one : thing.many}` };
}

export type Picture = { caption: string; detail?: string } & (
  | { type: 'barbell'; plates: number[] | null }
  | { type: 'dumbbell'; discs: number[] }
  | { type: 'stack'; stack: WeightStack }
  | { type: 'comparison'; comparison: Comparison }
);

/** The picture for a weight of an exercise (for bodyweight: the added weight); null when there is none to draw. */
export function pictureFor(exercise: { kind: ExerciseKind; equipment: Equipment | null; barKg: number | null }, weight: number): Picture | null {
  if (exercise.kind !== 'strength' && exercise.kind !== 'bodyweight') return null;
  const equipment = exercise.kind === 'strength' ? exercise.equipment : null;
  if (equipment === 'barbell') {
    const bar = exercise.barKg ?? 20;
    const plates = platesPerSide(weight, bar);
    const caption = plates === null ? '' : plates.length === 0 ? 'Just the bar' : `Each side: ${plates.join(' + ')}`;
    return { type: 'barbell', plates, caption, detail: `${round(bar)} kg bar` };
  }
  if (equipment === 'dumbbell') {
    return { type: 'dumbbell', discs: dumbbellDiscs(weight), caption: `2 × ${round(weight)} kg`, detail: `${round(weight * 2)} kg in your hands` };
  }
  if (equipment === 'machine') {
    const stack = weightStack(weight);
    const caption = stack.pin > 0 ? `Pin at plate ${stack.pin}${stack.addOn ? ' + add-on' : ''}` : stack.addOn ? 'Add-on only' : 'No plates';
    return { type: 'stack', stack, caption, detail: `${stack.step} kg per plate` };
  }
  const compared = comparison(weight);
  return compared && { type: 'comparison', comparison: compared, caption: compared.label };
}
