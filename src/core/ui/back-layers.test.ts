import { describe, expect, it } from 'vitest';
import { closeTopLayer, pushBackLayer } from './back-layers.ts';

describe('back layers', () => {
  it('closes the topmost layer first, then the one below, then nothing', () => {
    const closed: string[] = [];
    const removeSheet = pushBackLayer(() => {
      closed.push('sheet');
      removeSheet();
    });
    const removeMenu = pushBackLayer(() => {
      closed.push('menu');
      removeMenu();
    });
    expect([closeTopLayer(), closeTopLayer(), closeTopLayer()]).toEqual([true, true, false]);
    expect(closed).toEqual(['menu', 'sheet']);
  });

  it('keeps the order when a lower layer goes away first', () => {
    const closed: string[] = [];
    const removeLower = pushBackLayer(() => closed.push('lower'));
    const removeUpper = pushBackLayer(() => closed.push('upper'));
    removeLower();
    removeLower();
    closeTopLayer();
    expect(closed).toEqual(['upper']);
    removeUpper();
  });
});
