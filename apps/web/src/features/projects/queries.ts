import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/shared/db";
import { projects, subCounters } from "@/shared/db/schema";
import { type ProjectData } from "./projectSchema";
import { type ProjectStatus, type ProjectWithSubCounter } from "./types";

export async function getLastTouchedProject(userId: string) {
  const result = await db
    .select({ id: projects.id, name: projects.name })
    .from(projects)
    .where(
      and(
        eq(projects.userId, userId),
        inArray(projects.status, ["wip", "planned"]),
      ),
    )
    .orderBy(desc(projects.updatedAt), desc(projects.id))
    .limit(1);
  return result[0] ?? null;
}

export async function getProjectById(id: number, userId: string) {
  const project = await db.query.projects.findFirst({
    where: and(eq(projects.id, id), eq(projects.userId, userId)),
    with: {
      subCounter: true,
    },
  });
  return (project as ProjectWithSubCounter) || null;
}

export async function createProjectByUserId(
  userId: string,
  name: string,
  status: ProjectStatus,
): Promise<ProjectWithSubCounter> {
  const result = await db.transaction(async (tx) => {
    const newProject = await tx
      .insert(projects)
      .values({
        userId,
        name,
        status,
      })
      .returning();

    const newSubCounter = await tx
      .insert(subCounters)
      .values({ projectId: newProject[0].id })
      .returning();

    const newProjectWithSubCounter = {
      ...newProject[0],
      subCounter: { ...newSubCounter[0] },
    };

    return newProjectWithSubCounter;
  });

  return result;
}

export async function deleteProjectById(projectId: number, userId: string) {
  return await db.transaction(async (tx) => {
    const owned = await tx
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
    if (owned.length === 0) return false;

    await tx.delete(subCounters).where(eq(subCounters.projectId, projectId));
    await tx.delete(projects).where(eq(projects.id, projectId));

    return true;
  });
}

export async function updateProjectById(
  data: Partial<ProjectData>,
  projectId: number,
  userId: string,
) {
  const result = await db
    .update(projects)
    .set(data)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .returning();
  return result[0];
}
