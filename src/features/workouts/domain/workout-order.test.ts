import { describe, expect, it } from 'vitest';
import { moveExercise, removeExercise } from './workout-order.ts';

const order = (ids: string, ...linked: string[]) => ({ ids: ids.split(' '), supersets: new Set(linked) });

describe('moving an exercise', () => {
  it('moves to any place and keeps its link with it', () => {
    expect(moveExercise(order('a b c d', 'c'), 2, 0)).toEqual(order('c a b d', 'c'));
    expect(moveExercise(order('a b c d', 'a'), 0, 2)).toEqual(order('b c a d', 'a'));
  });

  it('never leaves the last exercise linked', () => {
    expect(moveExercise(order('a b c', 'a'), 0, 2)).toEqual(order('b c a'));
    expect(moveExercise(order('a b c', 'b'), 2, 0)).toEqual(order('c a b'));
  });

  it('leaves the list alone outside its ends', () => {
    const start = order('a b', 'a');
    expect(moveExercise(start, 0, -1)).toBe(start);
    expect(moveExercise(start, 1, 2)).toBe(start);
    expect(moveExercise(start, 1, 1)).toBe(start);
  });
});

describe('removing an exercise', () => {
  it('links the one before it with the one after it', () => {
    expect(removeExercise(order('a b c', 'a'), 1)).toEqual(order('a c', 'a'));
  });

  it('forgets the removed link and unlinks a new last exercise', () => {
    expect(removeExercise(order('a b c', 'b'), 1)).toEqual(order('a c'));
    expect(removeExercise(order('a b c', 'b'), 2)).toEqual(order('a b'));
  });
});
