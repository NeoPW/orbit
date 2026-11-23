import { and, asc, eq } from 'drizzle-orm';
import type { Db } from '../../../core/db/drizzle.ts';
import { notDeleted, updateFields, type Clock } from '../../../core/db/records.ts';
import { areas, goals, projects } from '../../../core/db/schema.ts';
import { spreadColors } from '../../../core/ui/colors.ts';

type BatchWrites = Parameters<Db['batch']>[0];

/** Each row's new colour from `spreadColors`, in the given order; rows whose colour already matches are left out. */
function changes(rows: { id: string; color: string | null }[]): { id: string; color: string }[] {
  const colors = spreadColors(rows.length);
  return rows.flatMap((row, i) => (row.color === colors[i] ? [] : [{ id: row.id, color: colors[i] as string }]));
}

/**
 * Gives the active projects, the active goals and all areas new, well-separated colours (see openspec settings,
 * "Spread colours"): within each kind in creation order, each the farthest from those before it. One batch, so it
 * syncs as one change; other projects and goals keep their colours.
 */
export async function spreadAllColors(db: Db, clock: Clock): Promise<void> {
  const [projectRows, goalRows, areaRows] = await Promise.all([
    db
      .select({ id: projects.id, color: projects.color })
      .from(projects)
      .where(and(eq(projects.status, 'active'), notDeleted(projects)))
      .orderBy(asc(projects.createdAt), asc(projects.id)),
    db
      .select({ id: goals.id, color: goals.color })
      .from(goals)
      .where(and(eq(goals.status, 'active'), notDeleted(goals)))
      .orderBy(asc(goals.createdAt), asc(goals.id)),
    db.select({ id: areas.id, color: areas.color }).from(areas).where(notDeleted(areas)).orderBy(asc(areas.createdAt), asc(areas.id)),
  ]);
  const fields = updateFields(clock);
  const writes = [
    ...changes(projectRows).map(({ id, color }) => db.update(projects).set({ ...fields, color }).where(eq(projects.id, id))),
    ...changes(goalRows).map(({ id, color }) => db.update(goals).set({ ...fields, color }).where(eq(goals.id, id))),
    ...changes(areaRows).map(({ id, color }) => db.update(areas).set({ ...fields, color }).where(eq(areas.id, id))),
  ];
  if (writes.length) await db.batch(writes as unknown as BatchWrites);
}
