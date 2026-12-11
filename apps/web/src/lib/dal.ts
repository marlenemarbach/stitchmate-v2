"use server";

import { cache } from "react";
import { connection } from "next/server";
import { and, count, desc, eq, inArray, max, sql } from "drizzle-orm";
import { db } from "@/db";
import { projects, subCounters, users } from "@/db/schema";
import { ProjectData } from "../actions/projects";
import { getSession } from "./auth";
import { ProjectStatus, ProjectWithSubCounter, SubCounter } from "./types";

/* --------------------------------------------------------------------------
 *  User
 * ------------------------------------------------------------------------*/

export const getCurrentUser = cache(async () => {
  await connection();

  const session = await getSession();
  if (!session) return null;

  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, session.userId));

  return result[0] || null;
});

export async function getUserByEmail(email: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  });
  return user || null;
}

/* --------------------------------------------------------------------------
 *  Projects
 * ------------------------------------------------------------------------*/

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

export async function getProjectListVersion(userId: string) {
  const result = await db
    .select({ count: count(), updatedAt: max(projects.updatedAt) })
    .from(projects)
    .where(eq(projects.userId, userId));
  return `${result[0].count}:${result[0].updatedAt ?? ""}`;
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
    await tx.delete(subCounters).where(eq(subCounters.projectId, projectId));

    await tx
      .delete(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));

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

/* --------------------------------------------------------------------------
 * Subcounter
 * ------------------------------------------------------------------------*/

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
