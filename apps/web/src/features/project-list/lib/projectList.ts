import { type ProjectStatus } from "@/features/projects/types/project";
import { formatRelativeDate, getCalendarDay, parseDbDate } from "./dates";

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

export type ProjectListSort = (typeof PROJECT_LIST_SORTS)[number];
export type ProjectListGroup = (typeof PROJECT_LIST_GROUPS)[number];
export type ProjectListOrder = "asc" | "desc";

export type ProjectListView = {
  sort: ProjectListSort;
  order: ProjectListOrder;
  group: ProjectListGroup;
};

// The sort key of the last row of a page, so the next page resumes after it.
export type ProjectListCursor = (string | number)[];

export type ProjectListPageItem = ProjectListItem & {
  hits: number[];
  // A status, or a month as "YYYY-MM".
  group: string;
};

export type ProjectListPage = {
  items: ProjectListPageItem[];
  nextCursor: ProjectListCursor | null;
  total: number;
  matching: number;
  groupCounts: Record<string, number>;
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

export const PROJECT_LIST_SORTS = ["created", "updated", "name"] as const;
export const PROJECT_LIST_GROUPS = ["status", "month"] as const;

export const DEFAULT_VIEW: ProjectListView = {
  sort: "created",
  order: "desc",
  group: "status",
};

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

// Which date a month group uses: the one the list is sorted by, else last updated.
export function getMonthField(sort: ProjectListSort) {
  return sort === "created" ? "createdAt" : "updatedAt";
}

const monthFormatters = new Map<string, Intl.DateTimeFormat>();

// "March" for a month in the past year, "March 2024" for one before that.
export function formatMonthGroup(
  key: string,
  now: Date,
  timeZone: string,
  locale = "en",
) {
  const [year, month] = key.split("-").map(Number);
  const today = getCalendarDay(now, timeZone);
  const monthsAgo = today.year * 12 + today.month - (year * 12 + month);
  const withYear = monthsAgo >= 12;
  const cacheKey = `${locale}|${withYear}`;
  let formatter = monthFormatters.get(cacheKey);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      month: "long",
      year: withYear ? "numeric" : undefined,
      timeZone: "UTC",
    });
    monthFormatters.set(cacheKey, formatter);
  }
  return formatter.format(new Date(Date.UTC(year, month - 1, 15)));
}
