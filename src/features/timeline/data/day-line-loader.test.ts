import { expect, it } from 'vitest';
import { openTestDatabase } from '../../../core/db/testing.ts';
import { checkHabit, createHabit } from '../../habits/data/habits-repository.ts';
import { completeTask, createTask } from '../../tasks/data/tasks-repository.ts';
import { loadDayWork } from './day-line-loader.ts';

it('tells habit checks from other work without a duration', async () => {
  const { db } = await openTestDatabase();
  const clock = () => new Date(2026, 9, 14, 9, 0);
  const habit = await createHabit(db, clock, { title: 'Stretch', projectId: null, goalId: null, scheduleType: 'daily', weekdays: [], timesPerWeek: null, reminderTime: null, active: true });
  if (!habit.ok) throw new Error('habit not created');
  await checkHabit(db, clock, habit.id, '2026-10-14');
  await completeTask(db, clock, await createTask(db, clock, { title: 'Tax return', notes: '', dueDate: null, projectId: null, goalId: null }), { kind: 'direct' });
  const { items, habitEntryIds } = await loadDayWork(db, '2026-10-14');
  expect(items.map((i) => [i.label, i.entryIds.some((id) => habitEntryIds.has(id))]).sort()).toEqual([
    ['Stretch', true],
    ['Tax return', false],
  ]);
});
