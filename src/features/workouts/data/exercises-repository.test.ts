import { describe, expect, it } from 'vitest';
import { createFields } from '../../../core/db/records.ts';
import { workouts } from '../../../core/db/schema.ts';
import { openTestDatabase } from '../../../core/db/testing.ts';
import { timingOf } from '../domain/workouts.ts';
import { createExercise, deleteExercise, exerciseHasSets, listExercises, setRestSeconds, updateExercise } from './exercises-repository.ts';
import { addSessionExercise, getSession, logSet, startSession } from './sessions-repository.ts';

const clock = () => new Date('2026-11-10T10:00:00Z');

async function ok(promise: ReturnType<typeof createExercise>) {
  const result = await promise;
  if (!result.ok) throw new Error('invalid');
  return result.id;
}

describe('exercises repository', () => {
  it('creates a strength exercise without a unit', async () => {
    const { db } = await openTestDatabase();
    await ok(createExercise(db, clock, { name: ' Bench press ', kind: 'strength', distanceUnit: 'km' }));
    expect(await listExercises(db)).toMatchObject([{ name: 'Bench press', kind: 'strength', distanceUnit: null }]);
  });

  it('stores the unit of an endurance exercise, km by default', async () => {
    const { db } = await openTestDatabase();
    await ok(createExercise(db, clock, { name: 'Swim', kind: 'endurance', distanceUnit: 'm' }));
    await ok(createExercise(db, clock, { name: 'Run', kind: 'endurance', distanceUnit: null }));
    expect(await listExercises(db)).toMatchObject([
      { name: 'Run', distanceUnit: 'km' },
      { name: 'Swim', distanceUnit: 'm' },
    ]);
  });

  it('drops the unit when the type changes', async () => {
    const { db } = await openTestDatabase();
    const id = await ok(createExercise(db, clock, { name: 'Run', kind: 'endurance', distanceUnit: 'km' }));
    await updateExercise(db, clock, id, { name: 'Run', kind: 'bodyweight', distanceUnit: 'km' });
    expect((await listExercises(db))[0]).toMatchObject({ kind: 'bodyweight', distanceUnit: null });
  });

  it('rejects a duplicate name but allows keeping its own', async () => {
    const { db } = await openTestDatabase();
    const id = await ok(createExercise(db, clock, { name: 'Bench press', kind: 'strength', distanceUnit: null }));
    expect(await createExercise(db, clock, { name: ' bench press ', kind: 'strength', distanceUnit: null })).toMatchObject({ ok: false });
    expect(await updateExercise(db, clock, id, { name: 'BENCH PRESS', kind: 'strength', distanceUnit: null })).toMatchObject({ ok: true });
  });

  it('removes a deleted exercise from the workouts that contain it', async () => {
    const { db } = await openTestDatabase();
    const dips = await ok(createExercise(db, clock, { name: 'Dips', kind: 'bodyweight', distanceUnit: null }));
    await db.insert(workouts).values({ ...createFields(clock, 'w1'), name: 'Push day', exerciseIds: ['x', dips, 'y'] });
    await db.insert(workouts).values({ ...createFields(clock, 'w2'), name: 'Legs', exerciseIds: ['x'] });
    await deleteExercise(db, clock, dips);
    expect(await listExercises(db)).toEqual([]);
    const rows = await db.select().from(workouts);
    expect(rows.find((w) => w.id === 'w1')?.exerciseIds).toEqual(['x', 'y']);
    expect(rows.find((w) => w.id === 'w2')?.exerciseIds).toEqual(['x']);
  });

  it('stores a barbell with a 20 kg bar by default', async () => {
    const { db } = await openTestDatabase();
    await ok(createExercise(db, clock, { name: 'Bench press', kind: 'strength', distanceUnit: null, equipment: 'barbell' }));
    expect((await listExercises(db))[0]).toMatchObject({ equipment: 'barbell', barKg: 20 });
    expect(await createExercise(db, clock, { name: 'Squat', kind: 'strength', distanceUnit: null, equipment: 'barbell', barKg: 60 })).toMatchObject({
      ok: false,
      errors: { bar: expect.any(String) },
    });
  });

  it('stores dumbbells without a bar, also once the exercise has sets', async () => {
    const { db } = await openTestDatabase();
    const id = await ok(createExercise(db, clock, { name: 'Incline press', kind: 'strength', distanceUnit: null }));
    const session = await startSession(db, clock, null);
    await addSessionExercise(db, clock, session, id);
    const entry = (await getSession(db, session))!.exercises[0]!;
    await logSet(db, clock, entry.id, { reps: '8', weight: '22.5', distance: '', duration: '' });
    await updateExercise(db, clock, id, { name: 'Incline press', kind: 'strength', distanceUnit: null, equipment: 'dumbbell', barKg: 20 });
    expect((await listExercises(db))[0]).toMatchObject({ equipment: 'dumbbell', barKg: null });
  });

  it('stores no equipment for a bodyweight exercise', async () => {
    const { db } = await openTestDatabase();
    await ok(createExercise(db, clock, { name: 'Pull-ups', kind: 'bodyweight', distanceUnit: null, equipment: 'barbell', barKg: 20 }));
    expect((await listExercises(db))[0]).toMatchObject({ equipment: null, barKg: null });
  });

  it('keeps the type and unit once the exercise has sets', async () => {
    const { db } = await openTestDatabase();
    const run = await ok(createExercise(db, clock, { name: 'Run', kind: 'endurance', distanceUnit: 'km' }));
    const swim = await ok(createExercise(db, clock, { name: 'Swim', kind: 'endurance', distanceUnit: 'm' }));
    const session = await startSession(db, clock, null);
    await addSessionExercise(db, clock, session, run);
    await addSessionExercise(db, clock, session, swim);
    const runRow = (await getSession(db, session))!.exercises[0]!;
    await logSet(db, clock, runRow.id, { reps: '', weight: '', distance: '5', duration: '27:30' });
    expect(await exerciseHasSets(db, run)).toBe(true);
    expect(await exerciseHasSets(db, swim)).toBe(false);
    await updateExercise(db, clock, run, { name: 'Easy run', kind: 'bodyweight', distanceUnit: 'm' });
    await updateExercise(db, clock, swim, { name: 'Swim', kind: 'bodyweight', distanceUnit: null });
    expect(await listExercises(db)).toMatchObject([
      { name: 'Easy run', kind: 'endurance', distanceUnit: 'km' },
      { name: 'Swim', kind: 'bodyweight', distanceUnit: null },
    ]);
  });

  it('creates a timed exercise with the default run (Create a timed exercise)', async () => {
    const { db } = await openTestDatabase();
    await ok(createExercise(db, clock, { name: 'Hamstring stretch', kind: 'timed', distanceUnit: null }));
    const [stretch] = await listExercises(db);
    expect(stretch?.kind).toBe('timed');
    expect(timingOf(stretch!)).toEqual({ holdSeconds: 30, rounds: 3, switchSeconds: 10 });
  });

  it('changes the run of a timed exercise, also once it has sets (Change the rounds)', async () => {
    const { db } = await openTestDatabase();
    const id = await ok(createExercise(db, clock, { name: 'Hamstring stretch', kind: 'timed', distanceUnit: null }));
    const session = await startSession(db, clock, null);
    await addSessionExercise(db, clock, session, id);
    const view = await getSession(db, session);
    await logSet(db, clock, view!.exercises[0]!.id, { reps: '', weight: '', distance: '', duration: '30' });
    const timing = { holdSeconds: 45, rounds: 4, switchSeconds: 10 };
    await ok(updateExercise(db, clock, id, { name: 'Hamstring stretch', kind: 'timed', distanceUnit: null, timing }));
    expect(timingOf((await listExercises(db))[0]!)).toEqual(timing);
  });

  it('stores no run for other types', async () => {
    const { db } = await openTestDatabase();
    await ok(createExercise(db, clock, { name: 'Dips', kind: 'bodyweight', distanceUnit: null, timing: { holdSeconds: 45, rounds: 4, switchSeconds: 10 } }));
    expect((await listExercises(db))[0]).toMatchObject({ holdSeconds: null, rounds: null, switchSeconds: null });
  });

  it('stores a rest time within 15 seconds and 10 minutes', async () => {
    const { db } = await openTestDatabase();
    const id = await ok(createExercise(db, clock, { name: 'Bench press', kind: 'strength', distanceUnit: null }));
    await setRestSeconds(db, clock, id, 120);
    expect((await listExercises(db))[0]?.restSeconds).toBe(120);
    await setRestSeconds(db, clock, id, 5);
    expect((await listExercises(db))[0]?.restSeconds).toBe(15);
    await setRestSeconds(db, clock, id, 900);
    expect((await listExercises(db))[0]?.restSeconds).toBe(600);
  });
});
