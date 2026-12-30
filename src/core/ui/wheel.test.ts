import { describe, expect, it } from 'vitest';
import { keyIndex, wheelIndex, wheelOffset } from './wheel.ts';

describe('wheel', () => {
  it('takes the nearest row and stays within the wheel', () => {
    expect(wheelIndex(wheelOffset(7), 24)).toBe(7);
    expect(wheelIndex(wheelOffset(7) + 23, 24)).toBe(8);
    expect(wheelIndex(-30, 24)).toBe(0);
    expect(wheelIndex(wheelOffset(30), 24)).toBe(23);
  });

  it('moves with the arrow keys and ignores others', () => {
    expect(keyIndex('ArrowDown', 3, 60)).toBe(4);
    expect(keyIndex('ArrowUp', 0, 60)).toBe(0);
    expect(keyIndex('End', 3, 60)).toBe(59);
    expect(keyIndex('Enter', 3, 60)).toBeNull();
  });
});
