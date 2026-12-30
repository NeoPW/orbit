import { describe, expect, it } from 'vitest';
import { createFields } from '../../../core/db/records.ts';
import { projects, tasks } from '../../../core/db/schema.ts';
import { openTestDatabase } from '../../../core/db/testing.ts';
import { nextStepBeforeStop } from './next-step-before-stop.ts';
import { getTimer, startTimer } from './timer-repository.ts';

const clock = () => new Date('2026-11-05T09:00:00Z');

async function session(otherIsNextStep: boolean) {
  const { db } = await openTestDatabase();
  const project = { ...createFields(clock), title: 'Wedding' };
  await db.insert(projects).values(project);
  const task = { ...createFields(clock), title: 'Draft outline', projectId: project.id, isNextStep: true };
  const other = { ...createFields(clock), title: 'Book venue', projectId: project.id, isNextStep: otherIsNextStep };
  await db.insert(tasks).values([task, other]);
  await startTimer(db, clock, { taskId: task.id });
  return { db, timer: (await getTimer(db))!, other };
}

describe('next step before completing a session', () => {
  it('asks for the last next step, offering the other open tasks', async () => {
    const { db, timer, other } = await session(false);
    const next = await nextStepBeforeStop(db, clock, timer);
    expect(next?.candidates.map((t) => t.id)).toEqual([other.id]);
  });

  it('does not ask while another next step remains', async () => {
    const { db, timer } = await session(true);
    expect(await nextStepBeforeStop(db, clock, timer)).toBeNull();
  });
});
