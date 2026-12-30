import { describe, expect, it } from 'vitest';
import { openTestDatabase } from '../../../core/db/testing.ts';
import { figures } from '../domain/history.ts';
import { createExercise } from './exercises-repository.ts';
import { countNewBests, loadExerciseHistory, loadSessionSummary } from './history-repository.ts';
import { addSessionExercise, finishSession, getSession, logSet, renameSession, startSession } from './sessions-repository.ts';

let now = new Date('2026-11-10T17:00:00Z');
const clock = () => now;

async function setup() {
  const { db } = await openTestDatabase();
  const ids: Record<string, string> = {};
  for (const [name, kind] of [
    ['Squat', 'strength'],
    ['Lunges', 'strength'],
    ['Push-ups', 'bodyweight'],
  ] as const) {
    const r = await createExercise(db, clock, { name, kind, distanceUnit: null });
    if (r.ok) ids[name] = r.id;
  }
  /** A finished session on the day, with sets of [reps, kg] per exercise. */
  async function session(day: number, sets: Record<string, [number, string?][]>, name = 'Legs') {
    now = new Date(`2026-11-${day}T17:00:00Z`);
    const id = await startSession(db, clock, null);
    await renameSession(db, clock, id, name);
    for (const exercise of Object.keys(sets)) await addSessionExercise(db, clock, id, ids[exercise]!);
    for (const entry of (await getSession(db, id))!.exercises) {
      for (const [reps, weight = ''] of sets[entry.name]!) {
        await logSet(db, clock, entry.id, { reps: String(reps), weight, distance: '', duration: '' });
      }
    }
    await finishSession(db, clock, id);
    return id;
  }
  return { db, ids, session };
}

describe('history repository', () => {
  it('gives the figures of a strength exercise', async () => {
    const { db, ids, session } = await setup();
    await session(11, { Squat: [[8, '60']] });
    await session(13, { Squat: [[8, '65']] });
    const history = (await loadExerciseHistory(db, ids['Squat']!))!;
    expect(figures('strength', history.sessions)).toMatchObject({ best: { reps: 8, weightKg: 65 }, e1rm: 82, sessions: 2 });
  });

  it('gives the figures of a bodyweight exercise', async () => {
    const { db, ids, session } = await setup();
    await session(11, { 'Push-ups': [[32], [28], [24]] });
    await session(13, { 'Push-ups': [[20], [20]] });
    const history = (await loadExerciseHistory(db, ids['Push-ups']!))!;
    expect(figures('bodyweight', history.sessions)).toMatchObject({ best: { reps: 32 }, e1rm: null, sessionReps: 84, sessions: 2 });
  });

  it('lists the sessions with their work sets and marks the new bests', async () => {
    const { db, ids, session } = await setup();
    await session(20, { Squat: [[8, '60']] });
    const best = await session(27, { Squat: [[8, '65'], [6, '65']] }, 'Push day');
    const history = (await loadExerciseHistory(db, ids['Squat']!))!;
    expect(history.sessions.at(-1)).toMatchObject({ id: best, name: 'Push day', sets: [{ reps: 8 }, { reps: 6 }] });
    expect([...history.bests]).toEqual([best]);
  });

  it('counts the new bests of recent sessions', async () => {
    const { db, session } = await setup();
    const first = await session(11, { Squat: [[8, '60']], Lunges: [[8, '20']] });
    const second = await session(13, { Squat: [[8, '65']], Lunges: [[8, '22.5']] });
    expect(await countNewBests(db, [first, second])).toEqual(new Map([[second, 2]]));
  });

  it('gives a summary the sessions before it only', async () => {
    const { db, ids, session } = await setup();
    const first = await session(11, { Squat: [[8, '60']] });
    const second = await session(13, { Squat: [[8, '65']] });
    await session(15, { Squat: [[8, '70']] });
    const summary = (await loadSessionSummary(db, second))!;
    expect(summary.earlier.get(ids['Squat']!)?.map((s) => s.id)).toEqual([first]);
  });
});
