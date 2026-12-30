import { describe, expect, it } from 'vitest';
import { createFields } from '../../../core/db/records.ts';
import { habits } from '../../../core/db/schema.ts';
import { openTestDatabase } from '../../../core/db/testing.ts';
import { deleteHabit } from '../../habits/data/habits-repository.ts';
import { NEW_TARGET, parseTarget } from '../domain/plans.ts';
import { createExercise } from './exercises-repository.ts';
import { createWorkout, getWorkout, listWorkouts, loadLinkOptions, updateWorkout } from './workouts-repository.ts';

const clock = () => new Date('2026-11-10T10:00:00Z');

async function setup() {
  const { db } = await openTestDatabase();
  const ids: string[] = [];
  for (const name of ['Bench press', 'Overhead press', 'Dips']) {
    const r = await createExercise(db, clock, { name, kind: 'strength', distanceUnit: null });
    if (r.ok) ids.push(r.id);
  }
  await db.insert(habits).values({ ...createFields(clock, 'h1'), title: 'Gym' });
  return { db, ids };
}

describe('workout plans', () => {
  const target = (input: Partial<typeof NEW_TARGET> = {}) => {
    const result = parseTarget('strength', { ...NEW_TARGET, ...input });
    if (!result.ok) throw new Error('invalid');
    return result.target;
  };
  const links = { projectId: null, goalId: null, habitId: null };

  async function saved(plan: (ids: string[]) => Record<string, { target: ReturnType<typeof target> | null; supersetNext: boolean }>) {
    const { db, ids } = await setup();
    const result = await createWorkout(db, clock, { name: 'Push day', exerciseIds: ids, plan: plan(ids), days: [4, 1], ...links });
    if (!result.ok) throw new Error('invalid');
    return { db, ids, id: result.id, workout: (await getWorkout(db, result.id))! };
  }

  it('stores a new target with progression on and a step of 2.5 kg', async () => {
    const { ids, workout } = await saved(([bench]) => ({ [bench!]: { target: target(), supersetNext: false } }));
    expect(workout.plan[ids[0]!]?.target).toMatchObject({ progression: true, stepKg: 2.5 });
    expect(workout.days).toEqual([1, 4]);
  });

  it('stores a smaller step', async () => {
    const { ids, workout } = await saved(([bench]) => ({ [bench!]: { target: target({ step: '1' }), supersetNext: false } }));
    expect(workout.plan[ids[0]!]?.target?.stepKg).toBe(1);
  });

  it('stores two warm-up sets', async () => {
    const { ids, workout } = await saved(([bench]) => ({ [bench!]: { target: target({ warmups: 2 }), supersetNext: false } }));
    expect(workout.plan[ids[0]!]?.target?.warmups).toBe(2);
  });

  it('drops entries of other exercises and a link from the last one', async () => {
    const { db, ids, id } = await saved(([bench, , dips]) => ({
      [bench!]: { target: null, supersetNext: true },
      [dips!]: { target: null, supersetNext: true },
      gone: { target: target(), supersetNext: false },
    }));
    const entry = { target: null, supersetNext: true };
    expect((await getWorkout(db, id))?.plan).toEqual({ [ids[0]!]: entry });
    await updateWorkout(db, clock, id, { name: 'Push day', exerciseIds: [ids[1]!], plan: { [ids[0]!]: entry }, days: [], ...links });
    expect(await getWorkout(db, id)).toMatchObject({ plan: {}, days: [] });
  });
});

describe('workouts repository', () => {
  it('creates a workout with its exercises in order', async () => {
    const { db, ids } = await setup();
    const result = await createWorkout(db, clock, { name: ' Push day ', exerciseIds: ids, projectId: null, goalId: null, habitId: null });
    expect(result.ok).toBe(true);
    const [workout] = await listWorkouts(db);
    expect(workout?.name).toBe('Push day');
    expect(workout?.exercises.map((e) => e.name)).toEqual(['Bench press', 'Overhead press', 'Dips']);
  });

  it('rejects a workout without exercises', async () => {
    const { db } = await setup();
    expect(await createWorkout(db, clock, { name: 'Push day', exerciseIds: [], projectId: null, goalId: null, habitId: null })).toMatchObject({
      ok: false,
      errors: { exercises: 'Add at least one exercise' },
    });
  });

  it('links a habit, and shows no habit once it is deleted', async () => {
    const { db, ids } = await setup();
    const result = await createWorkout(db, clock, { name: 'Push day', exerciseIds: ids, projectId: null, goalId: null, habitId: 'h1' });
    if (!result.ok) throw new Error('invalid');
    expect((await getWorkout(db, result.id))?.habitId).toBe('h1');
    await deleteHabit(db, clock, 'h1');
    expect((await getWorkout(db, result.id))?.habitId).toBeNull();
    const options = await loadLinkOptions(db, { projectId: null, goalId: null, habitId: null });
    expect(options.habits).toEqual([]);
  });

  it('keeps a deleted exercise out of the list even if the stored list still has it', async () => {
    const { db, ids } = await setup();
    const result = await createWorkout(db, clock, { name: 'Push day', exerciseIds: [...ids, 'gone'], projectId: null, goalId: null, habitId: null });
    if (!result.ok) throw new Error('invalid');
    expect((await getWorkout(db, result.id))?.exercises).toHaveLength(3);
    await updateWorkout(db, clock, result.id, { name: 'Push', exerciseIds: ids.slice(0, 1), projectId: null, goalId: null, habitId: null });
    expect((await getWorkout(db, result.id))?.name).toBe('Push');
  });
});
