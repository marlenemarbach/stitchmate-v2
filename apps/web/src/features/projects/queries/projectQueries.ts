import { redirect } from "next/navigation";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { getAuthenticatedUser } from "@/features/auth/queries/authQueries";
import { db } from "@/shared/db";
import { projects, subCounters } from "@/shared/db/schema";
import {
  MAX_COUNT,
  MIN_COUNT,
  type ProjectData,
  type SubCounterData,
} from "../lib/projectSchema";
import { type ProjectStatus, type ProjectWithSubCounter } from "../types/project";

// Every function here acts as the signed-in user, so callers can't skip the
// ownership check.
async function requireUserId() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return user.id;
}

function isOwnProject(projectId: number, userId: string) {
  return and(eq(projects.id, projectId), eq(projects.userId, userId));
}

export async function getLastTouchedProject() {
  const userId = await requireUserId();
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

export async function getProjectById(
  projectId: number,
): Promise<ProjectWithSubCounter | null> {
  const userId = await requireUserId();
  // The id comes from the URL, so it can be NaN.
  if (!Number.isSafeInteger(projectId)) return null;

  const project = await db.query.projects.findFirst({
    where: isOwnProject(projectId, userId),
    with: { subCounter: true },
  });
  if (!project) return null;

  const { subCounter } = project;
  if (!subCounter) throw new Error(`Project ${projectId} has no subcounter`);
  return { ...project, subCounter };
}

export async function createProjectWithSubCounter(
  name: string,
  status: ProjectStatus,
): Promise<ProjectWithSubCounter> {
  const userId = await requireUserId();
  return db.transaction(async (tx) => {
    const [project] = await tx
      .insert(projects)
      .values({ userId, name, status })
      .returning();
    const [subCounter] = await tx
      .insert(subCounters)
      .values({ projectId: project.id })
      .returning();

    return { ...project, subCounter };
  });
}

export async function updateProjectById(
  projectId: number,
  data: Partial<ProjectData>,
) {
  const userId = await requireUserId();
  const result = await db
    .update(projects)
    .set(data)
    .where(isOwnProject(projectId, userId))
    .returning();
  return result[0] ?? null;
}

// Adds to the stored count instead of setting it, so quick taps aren't lost.
export async function updateProjectCountById(
  projectId: number,
  direction: 1 | -1,
) {
  const userId = await requireUserId();
  const result = await db
    .update(projects)
    .set({
      count: sql`max(min(${projects.count} + ${direction}, ${MAX_COUNT}), ${MIN_COUNT})`,
    })
    .where(isOwnProject(projectId, userId))
    .returning();
  return result[0] ?? null;
}

export async function updateSubCounterByProjectId(
  projectId: number,
  data: Partial<SubCounterData>,
) {
  const userId = await requireUserId();
  const result = await db
    .update(subCounters)
    .set(data)
    .where(
      inArray(
        subCounters.projectId,
        db
          .select({ id: projects.id })
          .from(projects)
          .where(isOwnProject(projectId, userId)),
      ),
    )
    .returning();
  return result[0] ?? null;
}

export async function deleteProjectById(projectId: number) {
  const userId = await requireUserId();
  return db.transaction(async (tx) => {
    const owned = await tx
      .select({ id: projects.id })
      .from(projects)
      .where(isOwnProject(projectId, userId));
    if (owned.length === 0) return false;

    await tx.delete(subCounters).where(eq(subCounters.projectId, projectId));
    await tx.delete(projects).where(eq(projects.id, projectId));

    return true;
  });
}
