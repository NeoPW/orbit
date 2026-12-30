import type { NextStepChoice } from '../../tasks/data/tasks-repository.ts';

/**
 * The "What's next?" part of the phone's complete sheet as one choice: a typed task wins over picked ones,
 * and leaving both empty skips.
 */
export function nextStepAnswer(title: string, pickedIds: readonly string[]): NextStepChoice {
  if (title.trim() !== '') return { kind: 'new', title };
  if (pickedIds.length > 0) return { kind: 'pick', taskIds: [...pickedIds] };
  return { kind: 'skip' };
}
