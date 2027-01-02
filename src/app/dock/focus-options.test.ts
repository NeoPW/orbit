import { expect, it } from 'vitest';
import { openTestDatabase } from '../../core/db/testing.ts';
import { createTask } from '../../features/tasks/data/tasks-repository.ts';
import { loadFocusOptions } from './focus-options.ts';

it('offers the first four To do tasks to start, and every open task as a suggestion', async () => {
  const { db } = await openTestDatabase();
  for (const [i, title] of ['A', 'B', 'C', 'D', 'E', 'F'].entries()) {
    const clock = () => new Date(Date.UTC(2026, 9, 5, 9, i));
    await createTask(db, clock, { title, notes: '', dueDate: null, projectId: null, goalId: null });
  }
  const options = await loadFocusOptions(db);
  expect(options.next.map((t) => t.title)).toEqual(['A', 'B', 'C', 'D']);
  expect(options.tasks).toHaveLength(6);
});
