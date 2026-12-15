"use server";

import { redirect } from "next/navigation";
import z from "zod";
import { getAuthenticatedUser } from "@/features/auth/queries/authQueries";
import { PROJECT_STATUSES } from "@/shared/db/projectStatuses";
import {
  DEFAULT_VIEW,
  PROJECT_LIST_GROUPS,
  PROJECT_LIST_SORTS,
  type ProjectListPage,
  UPDATED_RANGES,
} from "../lib/projectList";
import { queryProjectList } from "../lib/projectListQuery";
import { getProjectListIndex } from "../queries/projectListQueries";

const MAX_LIMIT = 300;

const CursorSchema = z.array(z.union([z.number(), z.string().max(200)])).max(4);

const ViewSchema = z.object({
  sort: z.enum(PROJECT_LIST_SORTS).catch(DEFAULT_VIEW.sort),
  order: z.enum(["asc", "desc"]).catch(DEFAULT_VIEW.order),
  group: z.enum(PROJECT_LIST_GROUPS).catch(DEFAULT_VIEW.group),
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
  view: ViewSchema.catch(DEFAULT_VIEW),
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
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  const { view, cursor, limit, timeZone, ...filters } =
    RequestSchema.parse(request);
  const index = await getProjectListIndex(user.id);

  return queryProjectList(index, filters, {
    view,
    cursor,
    limit,
    timeZone,
    now: new Date(),
  });
}
