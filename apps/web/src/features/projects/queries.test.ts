import { describe, expect, test } from "bun:test";
import { projects, subCounters, users } from "@/shared/db/schema";
import { setupTestDb } from "@/shared/db/testSetup";

const getDb = setupTestDb();
const { deleteProjectById, getLastTouchedProject } = await import("./queries");

async function seed(
  rows: {
    name: string;
    updatedAt: string;
    status?: "planned" | "wip" | "completed" | "frogged";
  }[],
) {
  await getDb()
    .insert(users)
    .values({ id: "u1", email: "knitter@example.com", password: "x" });
  const inserted = await getDb()
    .insert(projects)
    .values(
      rows.map((row) => ({
        ...row,
        createdAt: "2026-01-01 10:00:00",
        userId: "u1",
      })),
    )
    .returning({ id: projects.id, name: projects.name });
  return Object.fromEntries(inserted.map((p) => [p.name, p.id]));
}

describe("getLastTouchedProject", () => {
  test("returns null without projects", async () => {
    expect(await getLastTouchedProject("nobody")).toBeNull();
  });

  test("picks the project updated last", async () => {
    const ids = await seed([
      { name: "Hat", updatedAt: "2026-12-06 10:00:00" },
      { name: "Socks", updatedAt: "2026-12-01 10:00:00" },
    ]);
    expect(await getLastTouchedProject("u1")).toEqual({
      id: ids.Hat,
      name: "Hat",
    });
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
    expect((await getLastTouchedProject("u1"))?.id).toBe(ids.Hat);
  });

  test("returns null when every project is done", async () => {
    await seed([
      {
        name: "Sweater",
        updatedAt: "2026-12-07 10:00:00",
        status: "completed",
      },
      { name: "Scarf", updatedAt: "2026-12-07 11:00:00", status: "frogged" },
    ]);
    expect(await getLastTouchedProject("u1")).toBeNull();
  });
});

describe("deleteProjectById", () => {
  async function seedWithSubCounter() {
    const { Hat } = await seed([
      { name: "Hat", updatedAt: "2026-12-06 10:00:00" },
    ]);
    await getDb().insert(subCounters).values({ projectId: Hat });
    return Hat;
  }

  test("deletes nothing when the project belongs to someone else", async () => {
    const projectId = await seedWithSubCounter();

    expect(await deleteProjectById(projectId, "intruder")).toBe(false);
    expect(await getDb().select().from(projects)).toHaveLength(1);
    expect(await getDb().select().from(subCounters)).toHaveLength(1);
  });

  test("deletes the owner's project and its subcounter", async () => {
    const projectId = await seedWithSubCounter();

    expect(await deleteProjectById(projectId, "u1")).toBe(true);
    expect(await getDb().select().from(projects)).toHaveLength(0);
    expect(await getDb().select().from(subCounters)).toHaveLength(0);
  });
});
