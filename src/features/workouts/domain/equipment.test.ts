import { describe, expect, it } from 'vitest';
import type { Equipment } from '../../../core/db/schema.ts';
import { pictureFor, platesPerSide } from './equipment.ts';

const strength = (equipment: Equipment | null) => ({ kind: 'strength' as const, equipment, barKg: equipment === 'barbell' ? 20 : null });
const bodyweight = { kind: 'bodyweight' as const, equipment: null, barKg: null };
const caption = (exercise: Parameters<typeof pictureFor>[0], weight: number) => pictureFor(exercise, weight)?.caption;

describe('barbell', () => {
  it('lists the plates per side', () => {
    expect(caption(strength('barbell'), 62.5)).toBe('Each side: 20 + 1.25');
  });

  it('shows just the bar', () => {
    expect(pictureFor(strength('barbell'), 20)).toMatchObject({ plates: [], caption: 'Just the bar' });
  });

  it('shows no plates for a weight the plates cannot make', () => {
    expect(platesPerSide(21, 20)).toBeNull();
    expect(platesPerSide(15, 20)).toBeNull();
  });
});

describe('dumbbells', () => {
  it('captions the pair', () => {
    expect(pictureFor(strength('dumbbell'), 22.5)).toMatchObject({ caption: '2 × 22.5 kg', detail: '45 kg in your hands' });
  });
});

describe('weight stack', () => {
  it('puts the pin under the last plate', () => {
    expect(pictureFor(strength('machine'), 45)).toMatchObject({ stack: { step: 5, pin: 9, addOn: false }, caption: 'Pin at plate 9' });
  });

  it('adds the rest as an add-on', () => {
    expect(caption(strength('machine'), 47.5)).toBe('Pin at plate 9 + add-on');
  });

  it('uses 10 kg plates on a heavy stack', () => {
    expect(pictureFor(strength('machine'), 90)).toMatchObject({ stack: { step: 10, pin: 9 }, caption: 'Pin at plate 9' });
  });
});

describe('comparison', () => {
  it('compares with Labradors', () => {
    expect(caption(strength(null), 62.5)).toBe('≈ 2.1 Labradors');
  });

  it('compares weighted dips with bikes', () => {
    expect(caption(bodyweight, 12.5)).toBe('≈ 1.3 bikes');
  });

  it('says one of exactly one', () => {
    expect(caption(strength(null), 4.5)).toBe('≈ 1 cat');
  });

  it('draws nothing for assistance or plain bodyweight', () => {
    expect(pictureFor(bodyweight, -15)).toBeNull();
    expect(pictureFor(bodyweight, 0)).toBeNull();
  });
});
