"use server";

import { redirect } from "next/navigation";
import z from "zod";
import { getCurrentUser } from "@/features/auth/server";
import { type ProjectListPage, UPDATED_RANGES } from "@/lib/projectList";
import { getProjectListIndex } from "@/lib/projectListQueries";
import { queryProjectList } from "@/lib/projectListQuery";
import { PROJECT_STATUSES } from "@/shared/db/projectStatuses";

const MAX_LIMIT = 300;

const CursorSchema = z.object({
  score: z.number(),
  status: z.enum(PROJECT_STATUSES),
  createdAt: z.string(),
  id: z.number().int(),
});

// .catch() silently replaces invalid fields with defaults; don't use this for mutations.
const RequestSchema = z.object({
  query: z.string().max(60).catch(""),
  statuses: z.array(z.enum(PROJECT_STATUSES)).catch([]),
  updated: z.enum(UPDATED_RANGES).nullable().catch(null),
  created: z
    .string()
    .regex(/^\d{4}$/)
    .nullable()
    .catch(null),
  cursor: CursorSchema.nullable().catch(null),
  limit: z.number().int().min(1).max(MAX_LIMIT).catch(30),
  timeZone: z
    .string()
    .refine((tz) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: tz });
        return true;
      } catch {
        return false;
      }
    })
    .catch("UTC"),
});

export type ProjectListRequest = Partial<z.output<typeof RequestSchema>>;

export async function getProjectListPage(
  request: ProjectListRequest,
): Promise<ProjectListPage> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { cursor, limit, timeZone, ...filters } = RequestSchema.parse(request);
  const index = await getProjectListIndex(user.id);

  return queryProjectList(index, filters, {
    cursor,
    limit,
    timeZone,
    now: new Date(),
  });
}
