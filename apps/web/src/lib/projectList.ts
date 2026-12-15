import { type ProjectStatus } from "@/features/projects";
import { formatRelativeDate, parseDbDate } from "./dates";

/* --------------------------------------------------------------------------
 *  Types
 * ------------------------------------------------------------------------*/

export type ProjectListItem = {
  id: number;
  name: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
};

export type UpdatedRange = (typeof UPDATED_RANGES)[number];

export type ProjectListFilters = {
  query: string;
  statuses: ProjectStatus[];
  updated: UpdatedRange | null;
  created: string | null;
};

export type ProjectListCursor = {
  score: number;
  status: ProjectStatus;
  createdAt: string;
  id: number;
};

export type ProjectListPageItem = ProjectListItem & {
  hits: number[];
};

export type ProjectListPage = {
  items: ProjectListPageItem[];
  nextCursor: ProjectListCursor | null;
  total: number;
  matching: number;
  sectionCounts: Partial<Record<ProjectStatus, number>>;
  facets: {
    status: Partial<Record<ProjectStatus, number>>;
    updated: Partial<Record<UpdatedRange, number>>;
    created: Record<string, number>;
  };
};

/* --------------------------------------------------------------------------
 *  Constants
 * ------------------------------------------------------------------------*/

export const OPEN_LIST_PARAM = "list=open";

export const STATUS_ORDER: ProjectStatus[] = [
  "wip",
  "planned",
  "completed",
  "frogged",
];

export const UPDATED_RANGES = ["30d", "months", "older"] as const;

export const EMPTY_FILTERS: ProjectListFilters = {
  query: "",
  statuses: [],
  updated: null,
  created: null,
};

export const SECTION_LABELS: Record<ProjectStatus, string> = {
  wip: "In progress",
  planned: "Planned",
  completed: "Completed",
  frogged: "Frogged",
};

/* --------------------------------------------------------------------------
 *  Helpers
 * ------------------------------------------------------------------------*/

export function getCreatedAtLabel(
  item: Pick<ProjectListItem, "createdAt">,
  now: Date,
  timeZone: string,
) {
  return `created ${formatRelativeDate(parseDbDate(item.createdAt), now, timeZone)}`;
}
