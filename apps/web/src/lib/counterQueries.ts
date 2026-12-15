import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/shared/db";
import { projects, subCounters } from "@/shared/db/schema";
import { type SubCounter } from "./projectTypes";

export async function updateProjectCountById(
  direction: 1 | -1,
  projectId: number,
  userId: string,
) {
  const result = await db
    .update(projects)
    .set({
      count: sql`max(min(${projects.count} + ${direction}, 99), 1)`,
    })
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));

  return result;
}

export async function updateSubCounterById(
  projectId: number,
  data: Partial<SubCounter>,
) {
  const result = await db
    .update(subCounters)
    .set(data)
    .where(and(eq(subCounters.projectId, projectId)))
    .returning();
  return result[0];
}
