import { FlaskConical } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { byArea, choose, cleanSelection } from './selection.ts';
import type { Area, Experiment } from './types.ts';

const experiment = (id: string, area: Area): Experiment => ({ id, area, name: id, description: '', icon: FlaskConical });
const all = [experiment('paper', 'look'), experiment('glass', 'look'), experiment('dock', 'navigation')];

describe('cleanSelection', () => {
  it('drops unknown ids, second choices of an area and values that are no list', () => {
    expect(cleanSelection(all, ['dock', 'glass', 'paper', 'gone'])).toEqual(['paper', 'dock']);
    expect(cleanSelection(all, null)).toEqual([]);
  });
});

describe('choose', () => {
  it('replaces the choice of the same area only', () => {
    expect(choose(all, ['paper', 'dock'], 'look', 'glass')).toEqual(['glass', 'dock']);
  });

  it('goes back to the original with null', () => {
    expect(choose(all, ['paper', 'dock'], 'look', null)).toEqual(['dock']);
  });
});

describe('byArea', () => {
  it('leaves out areas without experiments', () => {
    expect(byArea(all).map((group) => group.area)).toEqual(['look', 'navigation']);
  });
});
