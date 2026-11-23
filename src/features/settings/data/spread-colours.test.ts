import { describe, expect, it, vi } from 'vitest';
import { createFields } from '../../../core/db/records.ts';
import { areas, goals, projects } from '../../../core/db/schema.ts';
import { openTestDatabase } from '../../../core/db/testing.ts';
import { spreadColors } from '../../../core/ui/colors.ts';
import { spreadAllColors } from './spread-colours.ts';

const clock = () => new Date('2026-11-23T10:00:00Z');
const at = (minute: number) => () => new Date(Date.UTC(2026, 10, 1, 9, minute));
type Db = Awaited<ReturnType<typeof openTestDatabase>>['db'];

async function addProject(db: Db, minute: number, color: string | null, status: 'active' | 'completed' = 'active') {
  const fields = createFields(at(minute));
  await db.insert(projects).values({ ...fields, title: `P${minute}`, color, status });
  return fields.id;
}

const colorsOf = async (db: Db) =>
  (await db.select().from(projects)).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((p) => [p.status, p.color]);

describe('spreadAllColors', () => {
  it('splits up shared colours among the active projects (Shared colours split up)', async () => {
    const { db } = await openTestDatabase();
    for (let i = 0; i < 15; i++) await addProject(db, i, `pc${i % 8}`);
    await spreadAllColors(db, clock);
    const colors = (await colorsOf(db)).map(([, color]) => color);
    expect(new Set(colors).size).toBe(15);
    expect(colors).toEqual(spreadColors(15));
  });

  it('keeps the colours of inactive projects (Inactive projects kept)', async () => {
    const { db } = await openTestDatabase();
    await addProject(db, 0, 'pc3', 'completed');
    await addProject(db, 1, 'pc3');
    await spreadAllColors(db, clock);
    expect(await colorsOf(db)).toEqual([
      ['completed', 'pc3'],
      ['active', spreadColors(1)[0]],
    ]);
  });

  it('spreads goals and areas too, in one batch, with the same result twice', async () => {
    const { db } = await openTestDatabase();
    await addProject(db, 0, 'pc1');
    for (const [i, title] of ['Get fit', 'Thesis'].entries())
      await db.insert(goals).values({ ...createFields(at(i)), title, endDate: '2026-12-31', color: 'pc1' });
    for (const [i, name] of ['Job', 'Sport', 'Uni'].entries())
      await db.insert(areas).values({ ...createFields(at(i)), name, color: '#60A5FA', sortOrder: i });
    const batch = vi.spyOn(db, 'batch');
    await spreadAllColors(db, clock);
    expect(batch).toHaveBeenCalledTimes(1);
    const goalColors = (await db.select().from(goals)).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((g) => g.color);
    const areaColors = (await db.select().from(areas)).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((a) => a.color);
    expect(goalColors).toEqual(spreadColors(2));
    expect(areaColors).toEqual(spreadColors(3));
    await spreadAllColors(db, clock);
    expect(batch).toHaveBeenCalledTimes(1);
  });
});
