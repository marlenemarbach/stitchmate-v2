import "server-only";
import { count, eq, max } from "drizzle-orm";
import { db } from "@/shared/db";
import { projects } from "@/shared/db/schema";

export async function getProjectListIndex(userId: string) {
  return db
    .select({
      id: projects.id,
      name: projects.name,
      status: projects.status,
      createdAt: projects.createdAt,
      updatedAt: projects.updatedAt,
    })
    .from(projects)
    .where(eq(projects.userId, userId));
}

export async function getProjectListVersion(userId: string) {
  const result = await db
    .select({ count: count(), updatedAt: max(projects.updatedAt) })
    .from(projects)
    .where(eq(projects.userId, userId));
  return `${result[0].count}:${result[0].updatedAt ?? ""}`;
}
