import { and, eq, inArray, isNotNull } from 'drizzle-orm';
import type { Db } from '../../../core/db/drizzle.ts';
import { notDeleted } from '../../../core/db/records.ts';
import { exercises, goals, habits, projects, sessionExercises, sessionSets, workoutSessions } from '../../../core/db/schema.ts';
import { bestSessions, type PastSession } from '../domain/history.ts';
import type { Exercise } from './exercises-repository.ts';
import { getSession, type SessionView } from './sessions-repository.ts';

/** The work sets of the exercises in finished sessions: each exercise's sessions, oldest first, their sets in order. */
export async function loadExerciseSessions(db: Db, exerciseIds: string[]): Promise<Map<string, PastSession[]>> {
  const result = new Map<string, PastSession[]>(exerciseIds.map((id) => [id, []]));
  if (exerciseIds.length === 0) return result;
  const rows = await db
    .select({
      exerciseId: sessionExercises.exerciseId,
      sessionId: workoutSessions.id,
      name: workoutSessions.name,
      startedAt: workoutSessions.startedAt,
      position: sessionSets.position,
      reps: sessionSets.reps,
      weightKg: sessionSets.weightKg,
      distance: sessionSets.distance,
      durationSeconds: sessionSets.durationSeconds,
    })
    .from(sessionSets)
    .innerJoin(sessionExercises, eq(sessionExercises.id, sessionSets.sessionExerciseId))
    .innerJoin(workoutSessions, eq(workoutSessions.id, sessionExercises.sessionId))
    .where(
      and(
        notDeleted(sessionSets),
        notDeleted(sessionExercises),
        notDeleted(workoutSessions),
        isNotNull(workoutSessions.endedAt),
        inArray(sessionExercises.exerciseId, exerciseIds),
        eq(sessionSets.warmup, false),
      ),
    );
  rows.sort((a, b) => a.startedAt.localeCompare(b.startedAt) || a.sessionId.localeCompare(b.sessionId) || a.position - b.position);
  for (const { exerciseId, sessionId, name, startedAt, reps, weightKg, distance, durationSeconds } of rows) {
    const sessions = result.get(exerciseId)!;
    let session = sessions.at(-1);
    if (session?.id !== sessionId) {
      session = { id: sessionId, name, startedAt, sets: [] };
      sessions.push(session);
    }
    session.sets.push({ reps, weightKg, distance, durationSeconds });
  }
  return result;
}

export interface ExerciseHistoryData {
  exercise: Exercise;
  /** Oldest first. */
  sessions: PastSession[];
  /** The sessions that set a new best. */
  bests: Set<string>;
}

/** An exercise (not deleted) with its finished sessions. */
export async function loadExerciseHistory(db: Db, exerciseId: string): Promise<ExerciseHistoryData | undefined> {
  const [exercise] = await db
    .select()
    .from(exercises)
    .where(and(eq(exercises.id, exerciseId), notDeleted(exercises)));
  if (!exercise) return undefined;
  const sessions = (await loadExerciseSessions(db, [exerciseId])).get(exerciseId)!;
  return { exercise, sessions, bests: bestSessions(exercise.kind, sessions) };
}

export interface SessionSummaryData {
  view: SessionView;
  /** Per exercise, its sessions started before this one, oldest first. */
  earlier: Map<string, PastSession[]>;
  /** The title of the session's habit, and of its project or else goal, while they exist. */
  habit: string | null;
  loggedTo: string | null;
}

async function titleOf(db: Db, table: typeof habits | typeof projects | typeof goals, id: string | null): Promise<string | null> {
  if (!id) return null;
  const [row] = await db
    .select({ title: table.title })
    .from(table)
    .where(and(eq(table.id, id), notDeleted(table)));
  return row?.title ?? null;
}

export async function loadSessionSummary(db: Db, sessionId: string): Promise<SessionSummaryData | undefined> {
  const view = await getSession(db, sessionId);
  if (!view) return undefined;
  const all = await loadExerciseSessions(
    db,
    view.exercises.map((e) => e.exerciseId),
  );
  const before = (list: PastSession[]) => list.filter((s) => s.id !== sessionId && s.startedAt < view.session.startedAt);
  const { habitId, projectId, goalId } = view.session;
  return {
    view,
    earlier: new Map([...all].map(([id, list]) => [id, before(list)])),
    habit: await titleOf(db, habits, habitId),
    loggedTo: (await titleOf(db, projects, projectId)) ?? (await titleOf(db, goals, goalId)),
  };
}

/** The number of exercises each of the sessions set a new best for; sessions without one are left out. */
export async function countNewBests(db: Db, sessionIds: string[]): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (sessionIds.length === 0) return counts;
  const rows = await db
    .select({ exerciseId: sessionExercises.exerciseId, kind: exercises.kind })
    .from(sessionExercises)
    .innerJoin(exercises, eq(exercises.id, sessionExercises.exerciseId))
    .where(and(inArray(sessionExercises.sessionId, sessionIds), notDeleted(sessionExercises)));
  const kinds = new Map(rows.map((r) => [r.exerciseId, r.kind]));
  const wanted = new Set(sessionIds);
  for (const [exerciseId, sessions] of await loadExerciseSessions(db, [...kinds.keys()])) {
    for (const id of bestSessions(kinds.get(exerciseId)!, sessions)) {
      if (wanted.has(id)) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return counts;
}
