import { type CalendarDay, getCalendarDay, parseDbDate } from "./dates";
import { fuzzyMatch } from "./fuzzySearch";
import {
  type ProjectListCursor,
  type ProjectListFilters,
  type ProjectListItem,
  type ProjectListPage,
  STATUS_ORDER,
  type UpdatedRange,
} from "./projectList";

type Context = { now: Date; timeZone: string };

type ProjectDates = { updated: UpdatedRange; created: string };

type Dated = ProjectListItem & ProjectDates & { score: number; hits: number[] };

// Last-updated range and created year, in the user's time zone.
function getProjectDates(
  item: Pick<ProjectListItem, "createdAt" | "updatedAt">,
  today: CalendarDay,
  timeZone: string,
): ProjectDates {
  const days =
    today.index - getCalendarDay(parseDbDate(item.updatedAt), timeZone).index;
  return {
    updated: days <= 30 ? "30d" : days < 365 ? "months" : "older",
    created: String(getCalendarDay(parseDbDate(item.createdAt), timeZone).year),
  };
}

// Score, status, newest created, id; not updatedAt, so counting doesn't move rows.
function compareRanked(a: ProjectListCursor, b: ProjectListCursor) {
  if (a.score !== b.score) return b.score - a.score;
  if (a.status !== b.status) {
    return STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
  }
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
  return b.id - a.id;
}

// Whether a project passes the status, updated and created filters.
function matchesFilters(item: Dated, filters: ProjectListFilters) {
  if (filters.statuses.length && !filters.statuses.includes(item.status)) {
    return false;
  }
  if (filters.updated && item.updated !== filters.updated) return false;
  if (filters.created && item.created !== filters.created) return false;
  return true;
}

// Counts how often each value occurs.
function countBy<T extends string>(values: T[]) {
  const out = {} as Record<T, number>;
  for (const v of values) out[v] = (out[v] ?? 0) + 1;
  return out;
}

// One page of the list, with counts for sections and filter options.
export function queryProjectList(
  all: ProjectListItem[],
  filters: ProjectListFilters,
  options: Context & { cursor?: ProjectListCursor | null; limit: number },
): ProjectListPage {
  const { now, timeZone } = options;
  const today = getCalendarDay(now, timeZone);

  const searched: Dated[] = [];
  for (const item of all) {
    const match = fuzzyMatch(item.name, filters.query);
    if (!match) continue;
    searched.push({
      ...item,
      ...match,
      ...getProjectDates(item, today, timeZone),
    });
  }

  const matching = searched.filter((item) => matchesFilters(item, filters));
  matching.sort(compareRanked);

  // Resume after the cursor's position, not at an offset, so projects added
  // or deleted between batches cause no gaps or repeats.
  const start = options.cursor
    ? matching.findIndex((item) => compareRanked(item, options.cursor!) > 0)
    : 0;
  const page = start === -1 ? [] : matching.slice(start, start + options.limit);
  const last = page[page.length - 1];
  const hasMore = start !== -1 && start + page.length < matching.length;

  // Each option's count ignores its own filter, so the menu still shows how
  // many projects the other options would match.
  const facetBase = (patch: Partial<ProjectListFilters>) =>
    searched.filter((item) => matchesFilters(item, { ...filters, ...patch }));

  return {
    items: page.map(({ id, name, status, createdAt, updatedAt, hits }) => ({
      id,
      name,
      status,
      createdAt,
      updatedAt,
      hits,
    })),
    nextCursor:
      hasMore && last
        ? {
            score: last.score,
            status: last.status,
            createdAt: last.createdAt,
            id: last.id,
          }
        : null,
    total: all.length,
    matching: matching.length,
    sectionCounts: countBy(matching.map((item) => item.status)),
    facets: {
      status: countBy(facetBase({ statuses: [] }).map((i) => i.status)),
      updated: countBy(facetBase({ updated: null }).map((i) => i.updated)),
      created: countBy(facetBase({ created: null }).map((i) => i.created)),
    },
  };
}
