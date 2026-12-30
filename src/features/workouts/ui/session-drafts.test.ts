import { describe, expect, it } from 'vitest';
import { clearDraft, getDrafts, rowKey, setDraft, setDrafts } from './session-drafts.ts';

describe('session drafts', () => {
  const keys = [0, 1, 2].map((index) => rowKey('bench', { index }));

  it('applies a value to all planned rows, keeping their other values', () => {
    setDraft(keys[1]!, { reps: '5' });
    setDrafts(keys, { weight: '65' });
    expect(keys.map((k) => getDrafts()[k])).toEqual([{ weight: '65' }, { reps: '5', weight: '65' }, { weight: '65' }]);
    expect(getDrafts()[rowKey('bench', { index: 0, warmup: true })]).toBeUndefined();
  });

  it('forgets a logged row', () => {
    clearDraft(keys[0]!);
    expect(getDrafts()[keys[0]!]).toBeUndefined();
    expect(getDrafts()[keys[2]!]).toBeDefined();
  });
});
