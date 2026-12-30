import { describe, expect, it } from 'vitest';
import { modalityOf } from './input-modality.ts';

const field = { tagName: 'INPUT', type: 'text' };

describe('modalityOf', () => {
  it('is touch after a tap and keyboard after a mouse click', () => {
    expect(modalityOf({ type: 'pointerdown', pointerType: 'touch' })).toBe('touch');
    expect(modalityOf({ type: 'pointerdown', pointerType: 'mouse' })).toBe('keyboard');
  });

  it('is keyboard after Tab and arrow keys', () => {
    expect(modalityOf({ type: 'keydown', key: 'Tab', target: field })).toBe('keyboard');
    expect(modalityOf({ type: 'keydown', key: 'ArrowDown', target: { tagName: 'BUTTON' } })).toBe('keyboard');
  });

  it('does not change while typing in a field', () => {
    for (const key of ['a', 'Enter', 'Backspace', 'ArrowLeft']) expect(modalityOf({ type: 'keydown', key, target: field })).toBeNull();
  });
});
