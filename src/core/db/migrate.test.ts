import { describe, expect, it } from 'vitest';
import { createNodeDriver } from '../../platform/db/node.ts';
import type { SqlDriver } from '../../platform/db/driver.ts';
import { migrate } from './migrate.ts';
import { createFields } from './records.ts';
import { dailyNotes, habitChecks, logEntries, notes, projects, weeklyReviews } from './schema.ts';
import { openTestDatabase } from './testing.ts';
import { SCHEMA_VERSION } from './version.ts';

function bundledMigrationsForTest() {
  const files = import.meta.glob('../../../drizzle/*.sql', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
  return Object.entries(files)
    .map(([path, sql]) => ({ version: Number(/(\d+)_[^/]*\.sql$/.exec(path)![1]) + 1, sql }))
    .sort((a, b) => a.version - b.version);
}

const clock = () => new Date('2026-11-05T10:00:00.000Z');

async function scalar(driver: SqlDriver, sql: string) {
  return (await driver.query(sql, [], 'get')).rows[0]?.[0];
}

const EXTRA_OK = {
  version: 14,
  sql: 'ALTER TABLE `areas` ADD `icon` text;--> statement-breakpoint\nCREATE TABLE `extra` (`id` text);',
};
const EXTRA_FAILING = {
  version: 14,
  sql: 'CREATE TABLE `half` (`id` text);--> statement-breakpoint\nINSERT INTO `no_such_table` VALUES (1);',
};

describe('migrations', () => {
  it('creates 19 entity tables and settings on a fresh install at version 13', async () => {
    const { driver, schemaVersion } = await openTestDatabase();
    expect(schemaVersion).toBe(13);
    expect(await scalar(driver, 'PRAGMA user_version')).toBe(13);
    const tables = await driver.query("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name", [], 'all');
    const names = tables.rows.map((r) => r[0]);
    expect(names).toHaveLength(20);
    expect(names).toContain('settings');
  });

  it('exposes the latest migration number as SCHEMA_VERSION', async () => {
    const { schemaVersion } = await openTestDatabase();
    expect(SCHEMA_VERSION).toBe(schemaVersion);
  });

  it('runs nothing when already at the current version', async () => {
    const driver = createNodeDriver();
    await migrate(driver);
    await driver.query('CREATE TABLE marker (x)', [], 'run');
    const result = await migrate(driver);
    expect(result).toEqual({ fromVersion: 13, schemaVersion: 13 });
  });

  it('upgrades with a newer migration and keeps existing rows', async () => {
    const driver = createNodeDriver();
    await migrate(driver);
    await driver.query("INSERT INTO areas (id, created_at, updated_at, name, color) VALUES ('a', 't', 't', 'Job', '#000000')", [], 'run');
    const result = await migrate(driver, [
      { version: 1, sql: 'SELECT 1' },
      { version: 2, sql: 'SELECT 1' },
      { version: 3, sql: 'SELECT 1' },
      { version: 4, sql: 'SELECT 1' },
      { version: 5, sql: 'SELECT 1' },
      { version: 6, sql: 'SELECT 1' },
      { version: 7, sql: 'SELECT 1' },
      { version: 8, sql: 'SELECT 1' },
      { version: 9, sql: 'SELECT 1' },
      { version: 10, sql: 'SELECT 1' },
      { version: 11, sql: 'SELECT 1' },
      { version: 12, sql: 'SELECT 1' },
      { version: 13, sql: 'SELECT 1' },
      EXTRA_OK,
    ]);
    expect(result).toEqual({ fromVersion: 13, schemaVersion: 14 });
    expect(await scalar(driver, 'PRAGMA user_version')).toBe(14);
    expect(await scalar(driver, "SELECT name FROM areas WHERE id = 'a'")).toBe('Job');
    expect(await scalar(driver, 'SELECT count(*) FROM extra')).toBe(0);
  });

  it('leaves no partial changes and the old version when a migration fails', async () => {
    const driver = createNodeDriver();
    await migrate(driver);
    await expect(
      migrate(driver, [
        { version: 1, sql: 'SELECT 1' },
        { version: 2, sql: 'SELECT 1' },
        { version: 3, sql: 'SELECT 1' },
        { version: 4, sql: 'SELECT 1' },
        { version: 5, sql: 'SELECT 1' },
        { version: 6, sql: 'SELECT 1' },
        { version: 7, sql: 'SELECT 1' },
        { version: 8, sql: 'SELECT 1' },
        { version: 9, sql: 'SELECT 1' },
        { version: 10, sql: 'SELECT 1' },
        { version: 11, sql: 'SELECT 1' },
        { version: 12, sql: 'SELECT 1' },
        { version: 13, sql: 'SELECT 1' },
        EXTRA_FAILING,
      ]),
    ).rejects.toThrow();
    expect(await scalar(driver, 'PRAGMA user_version')).toBe(13);
    expect(await scalar(driver, "SELECT count(*) FROM sqlite_master WHERE name = 'half'")).toBe(0);
  });

  it('rolls back user_version itself with the batch', async () => {
    const driver = createNodeDriver();
    await expect(
      driver.batch([
        { sql: 'PRAGMA user_version = 6', params: [], method: 'run' },
        { sql: 'INSERT INTO nope VALUES (1)', params: [], method: 'run' },
      ]),
    ).rejects.toThrow();
    expect(await scalar(driver, 'PRAGMA user_version')).toBe(0);
  });
});

describe('project colour migration', () => {
  it('adds an empty colour to projects of a version-1 database and keeps the rows', async () => {
    const driver = createNodeDriver();
    const all = bundledMigrationsForTest();
    await migrate(driver, all.slice(0, 1));
    await driver.query("INSERT INTO projects (id, created_at, updated_at, title) VALUES ('p', 't', 't', 'Garden')", [], 'run');
    const result = await migrate(driver);
    expect(result).toEqual({ fromVersion: 1, schemaVersion: 13 });
    expect(await scalar(driver, "SELECT title FROM projects WHERE id = 'p'")).toBe('Garden');
    expect(await scalar(driver, "SELECT color FROM projects WHERE id = 'p'")).toBeNull();
  });
});

describe('habit link migration', () => {
  it('adds an empty habit link to the timer and log entries of a version-2 database and keeps the rows', async () => {
    const driver = createNodeDriver();
    await migrate(driver, bundledMigrationsForTest().slice(0, 2));
    await driver.query("INSERT INTO log_entries (id, created_at, updated_at, occurred_at) VALUES ('l', 't', 't', 't')", [], 'run');
    const result = await migrate(driver);
    expect(result).toEqual({ fromVersion: 2, schemaVersion: 13 });
    expect(await scalar(driver, "SELECT occurred_at FROM log_entries WHERE id = 'l'")).toBe('t');
    expect(await scalar(driver, "SELECT habit_id FROM log_entries WHERE id = 'l'")).toBeNull();
    expect(await scalar(driver, 'SELECT count(*) FROM timers WHERE habit_id IS NULL')).toBe(0);
  });
});

describe('timer session migration', () => {
  it('adds the paused state and worked minutes to a version-3 timer and keeps it running', async () => {
    const driver = createNodeDriver();
    await migrate(driver, bundledMigrationsForTest().slice(0, 3));
    await driver.query(
      "INSERT INTO timers (id, created_at, updated_at, started_at, planned_minutes) VALUES ('t', 'x', 'x', '2026-11-07T09:00:00.000Z', 30)",
      [],
      'run',
    );
    const result = await migrate(driver);
    expect(result).toEqual({ fromVersion: 3, schemaVersion: 13 });
    expect(await scalar(driver, "SELECT planned_minutes FROM timers WHERE id = 't'")).toBe(30);
    expect(await scalar(driver, "SELECT paused_at FROM timers WHERE id = 't'")).toBeNull();
    expect(await scalar(driver, "SELECT worked_seconds FROM timers WHERE id = 't'")).toBe(0);
  });
});

describe('workout tables migration', () => {
  it('adds empty exercise and workout tables to a version-7 database and keeps the rows', async () => {
    const driver = createNodeDriver();
    await migrate(driver, bundledMigrationsForTest().slice(0, 7));
    await driver.query("INSERT INTO tasks (id, created_at, updated_at, title) VALUES ('t', 'x', 'x', 'Call')", [], 'run');
    await driver.query("INSERT INTO habits (id, created_at, updated_at, title) VALUES ('h', 'x', 'x', 'Gym')", [], 'run');
    const result = await migrate(driver);
    expect(result).toEqual({ fromVersion: 7, schemaVersion: 13 });
    expect(await scalar(driver, "SELECT title FROM tasks WHERE id = 't'")).toBe('Call');
    expect(await scalar(driver, "SELECT title FROM habits WHERE id = 'h'")).toBe('Gym');
    expect(await scalar(driver, 'SELECT count(*) FROM exercises')).toBe(0);
    expect(await scalar(driver, 'SELECT count(*) FROM workouts')).toBe(0);
  });
});

describe('workout sessions migration', () => {
  it('adds empty session tables to a version-8 database and keeps the rows', async () => {
    const driver = createNodeDriver();
    await migrate(driver, bundledMigrationsForTest().slice(0, 8));
    await driver.query("INSERT INTO exercises (id, created_at, updated_at, name, kind) VALUES ('e', 'x', 'x', 'Run', 'endurance')", [], 'run');
    await driver.query("INSERT INTO workouts (id, created_at, updated_at, name) VALUES ('w', 'x', 'x', 'Legs')", [], 'run');
    const result = await migrate(driver);
    expect(result).toEqual({ fromVersion: 8, schemaVersion: 13 });
    expect(await scalar(driver, "SELECT name FROM exercises WHERE id = 'e'")).toBe('Run');
    expect(await scalar(driver, "SELECT name FROM workouts WHERE id = 'w'")).toBe('Legs');
    for (const table of ['workout_sessions', 'session_exercises', 'session_sets']) {
      expect(await scalar(driver, `SELECT count(*) FROM ${table}`)).toBe(0);
    }
  });
});

describe('schema constraints', () => {
  it('rejects a second habit check for the same habit and date', async () => {
    const { db } = await openTestDatabase();
    const row = { habitId: 'h', date: '2026-11-05' };
    await db.insert(habitChecks).values({ ...createFields(clock), ...row });
    await expect(db.insert(habitChecks).values({ ...createFields(clock), ...row })).rejects.toThrow();
  });

  it('rejects a second weekly review for the same week', async () => {
    const { db } = await openTestDatabase();
    const row = { weekStart: '2026-11-02' };
    await db.insert(weeklyReviews).values({ ...createFields(clock), ...row });
    await expect(db.insert(weeklyReviews).values({ ...createFields(clock), ...row })).rejects.toThrow();
  });

  it('rejects a second note for the same target and week', async () => {
    const { db } = await openTestDatabase();
    const row = { targetType: 'project', targetId: 'p', weekStart: '2026-11-02' } as const;
    await db.insert(notes).values({ ...createFields(clock), ...row });
    await expect(db.insert(notes).values({ ...createFields(clock), ...row })).rejects.toThrow();
  });

  it('rejects a second daily note for the same date', async () => {
    const { db } = await openTestDatabase();
    const row = { date: '2026-11-09' };
    await db.insert(dailyNotes).values({ ...createFields(clock), ...row });
    await expect(db.insert(dailyNotes).values({ ...createFields(clock), ...row })).rejects.toThrow();
  });

  it('stores the workout log source as text', async () => {
    const { db, driver } = await openTestDatabase();
    await db.insert(logEntries).values({ ...createFields(clock, 'l'), occurredAt: '2026-11-10T17:05:00.000Z', source: 'workout' });
    expect(await scalar(driver, "SELECT source FROM log_entries WHERE id = 'l'")).toBe('workout');
    expect((await db.select().from(logEntries))[0]?.source).toBe('workout');
  });

  it('stores a backlog project status as text', async () => {
    const { db, driver } = await openTestDatabase();
    await db.insert(projects).values({ ...createFields(clock, 'p'), title: 'P', status: 'backlog' });
    expect(await scalar(driver, "SELECT status FROM projects WHERE id = 'p'")).toBe('backlog');
  });
});
