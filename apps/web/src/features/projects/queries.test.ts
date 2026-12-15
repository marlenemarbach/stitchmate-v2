import { beforeEach, describe, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
// eslint-disable-next-line import/no-restricted-paths -- signs in with a real token
import { generateJWT } from "@/features/auth/auth";
import { projects, subCounters, users } from "@/shared/db/schema";
import { setupTestDb } from "@/shared/db/testSetup";

const getDb = setupTestDb();
let token: string | undefined;

mock.module("next/server", () => ({ connection: async () => {} }));
mock.module("next/headers", () => ({
  cookies: async () => ({ get: () => token && { value: token } }),
}));

const {
  createProjectWithSubCounter,
  deleteProjectById,
  getLastTouchedProject,
  getProjectById,
  updateProjectById,
  updateProjectCountById,
  updateSubCounterByProjectId,
} = await import("./queries");

async function signInAs(userId: string) {
  token = await generateJWT({ userId });
}

beforeEach(async () => {
  await getDb()
    .insert(users)
    .values([
      { id: "u1", email: "knitter@example.com", password: "x" },
      { id: "intruder", email: "intruder@example.com", password: "x" },
    ]);
  await signInAs("u1");
});

async function seed(rows: Omit<typeof projects.$inferInsert, "userId">[]) {
  const inserted = await getDb()
    .insert(projects)
    .values(rows.map((row) => ({ ...row, userId: "u1" })))
    .returning({ id: projects.id, name: projects.name });
  return Object.fromEntries(inserted.map((p) => [p.name, p.id]));
}

async function seedHat(count = 5) {
  const { Hat } = await seed([{ name: "Hat", count }]);
  await getDb().insert(subCounters).values({ projectId: Hat });
  return Hat;
}

async function storedProject(id: number) {
  const result = await getDb()
    .select()
    .from(projects)
    .where(eq(projects.id, id));
  return result[0];
}

describe("getLastTouchedProject", () => {
  test("returns null without projects", async () => {
    expect(await getLastTouchedProject()).toBeNull();
  });

  test("picks the project updated last", async () => {
    const ids = await seed([
      { name: "Hat", updatedAt: "2026-12-06 10:00:00" },
      { name: "Socks", updatedAt: "2026-12-01 10:00:00" },
    ]);
    expect(await getLastTouchedProject()).toEqual({ id: ids.Hat, name: "Hat" });
  });

  test("skips completed and frogged projects", async () => {
    const ids = await seed([
      { name: "Hat", updatedAt: "2026-11-01 10:00:00" },
      {
        name: "Sweater",
        updatedAt: "2026-12-07 10:00:00",
        status: "completed",
      },
      { name: "Scarf", updatedAt: "2026-12-07 11:00:00", status: "frogged" },
    ]);
    expect((await getLastTouchedProject())?.id).toBe(ids.Hat);
  });

  test("returns null when every project is done", async () => {
    await seed([
      { name: "Sweater", status: "completed" },
      { name: "Scarf", status: "frogged" },
    ]);
    expect(await getLastTouchedProject()).toBeNull();
  });
});

describe("getProjectById", () => {
  test("returns the project with its subcounter", async () => {
    const id = await seedHat();
    expect(await getProjectById(id)).toMatchObject({
      id,
      name: "Hat",
      subCounter: { projectId: id },
    });
  });

  test.each([999, NaN, 1.5])("returns null for id %p", async (id) => {
    await seedHat();
    expect(await getProjectById(id)).toBeNull();
  });
});

describe("createProjectWithSubCounter", () => {
  test("creates both for the signed-in user", async () => {
    const created = await createProjectWithSubCounter("Socks", "planned");
    expect(created).toMatchObject({ userId: "u1", count: 1 });
    expect(await getProjectById(created.id)).toEqual(created);
  });
});

describe("updateProjectCountById", () => {
  test.each([
    { from: 5, direction: 1, to: 6 },
    { from: 5, direction: -1, to: 4 },
    { from: 99, direction: 1, to: 99 },
    { from: 1, direction: -1, to: 1 },
  ] as const)(
    "counts from $from by $direction to $to",
    async ({ from, direction, to }) => {
      const id = await seedHat(from);
      expect((await updateProjectCountById(id, direction))?.count).toBe(to);
    },
  );

  test("returns null for a missing project", async () => {
    expect(await updateProjectCountById(999, 1)).toBeNull();
  });
});

test("updateProjectById changes only the given fields", async () => {
  const id = await seedHat();
  await updateProjectById(id, { name: "Beanie" });
  expect(await storedProject(id)).toMatchObject({ name: "Beanie", count: 5 });
});

test("updateSubCounterByProjectId leaves other projects' subcounters alone", async () => {
  const id = await seedHat();
  const other = await createProjectWithSubCounter("Socks", "wip");

  const updated = await updateSubCounterByProjectId(id, { interval: 7 });

  expect(updated).toMatchObject({ projectId: id, interval: 7 });
  expect((await getProjectById(other.id))?.subCounter.interval).toBe(2);
});

test("deleteProjectById deletes the project and its subcounter", async () => {
  const id = await seedHat();
  expect(await deleteProjectById(id)).toBe(true);
  expect(await getDb().select().from(projects)).toHaveLength(0);
  expect(await getDb().select().from(subCounters)).toHaveLength(0);
});

describe("someone else's project", () => {
  test("can't be read, changed or deleted", async () => {
    const id = await seedHat();
    const before = await getProjectById(id);
    await signInAs("intruder");

    expect(await getLastTouchedProject()).toBeNull();
    expect(await getProjectById(id)).toBeNull();
    expect(await updateProjectById(id, { name: "Mine" })).toBeNull();
    expect(await updateProjectCountById(id, 1)).toBeNull();
    expect(await updateSubCounterByProjectId(id, { active: true })).toBeNull();
    expect(await deleteProjectById(id)).toBe(false);

    await signInAs("u1");
    expect(await getProjectById(id)).toEqual(before);
  });
});

describe("signed out", () => {
  test("every function redirects to login", async () => {
    const id = await seedHat();
    token = undefined;

    for (const call of [
      () => getLastTouchedProject(),
      () => getProjectById(id),
      () => createProjectWithSubCounter("Socks", "wip"),
      () => updateProjectById(id, { name: "Mine" }),
      () => updateProjectCountById(id, 1),
      () => updateSubCounterByProjectId(id, { active: true }),
      () => deleteProjectById(id),
    ]) {
      await expect(call()).rejects.toMatchObject({
        digest: expect.stringContaining("/login"),
      });
    }
    expect((await storedProject(id)).name).toBe("Hat");
  });
});
