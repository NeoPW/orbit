import { describe, expect, it } from 'vitest';
import { nextStepAnswer } from './next-step-answer.ts';

describe('next step answer', () => {
  it('creates the typed task', () => {
    expect(nextStepAnswer('Write intro', [])).toEqual({ kind: 'new', title: 'Write intro' });
  });

  it('marks the picked tasks', () => {
    expect(nextStepAnswer('  ', ['a', 'b'])).toEqual({ kind: 'pick', taskIds: ['a', 'b'] });
  });

  it('skips when left empty', () => {
    expect(nextStepAnswer('', [])).toEqual({ kind: 'skip' });
  });
});
