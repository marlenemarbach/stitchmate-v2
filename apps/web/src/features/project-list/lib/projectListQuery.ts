import { type CalendarDay, getCalendarDay, parseDbDate } from "./dates";
import { fuzzyMatch } from "./fuzzySearch";
import {
  DEFAULT_VIEW,
  type ProjectListCursor,
  type ProjectListFilters,
  type ProjectListItem,
  type ProjectListPage,
  type ProjectListView,
  STATUS_ORDER,
  type UpdatedRange,
  getMonthField,
} from "./projectList";

type Context = { now: Date; timeZone: string };

type ProjectDates = { updated: UpdatedRange; created: string };

type Dated = ProjectListItem &
  ProjectDates & { score: number; hits: number[]; group: string };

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

const collator = new Intl.Collator("en", {
  sensitivity: "base",
  numeric: true,
});

type KeyPart = { dir: 1 | -1; text?: boolean };

// How each part of a sort key compares: search score, group, sort field, id.
function getKeySpec(view: ProjectListView, searching: boolean): KeyPart[] {
  const dir = view.order === "asc" ? 1 : -1;
  const groupDir =
    view.group === "status" ? 1 : view.sort === "name" ? -1 : dir;
  return [
    ...(searching ? [{ dir: -1 } as const] : []),
    { dir: groupDir },
    { dir, text: view.sort === "name" },
    { dir },
  ];
}

// Not updatedAt unless sorting or grouping by it, so counting doesn't move rows.
function getKey(
  item: Dated,
  view: ProjectListView,
  searching: boolean,
): ProjectListCursor {
  const group =
    view.group === "status" ? STATUS_ORDER.indexOf(item.status) : item.group;
  const field =
    view.sort === "name"
      ? item.name
      : view.sort === "created"
        ? item.createdAt
        : item.updatedAt;
  return [...(searching ? [item.score] : []), group, field, item.id];
}

function compareKeys(
  a: ProjectListCursor,
  b: ProjectListCursor,
  spec: KeyPart[],
) {
  for (let i = 0; i < spec.length; i++) {
    const x = a[i];
    const y = b[i];
    if (x === y) continue;
    const diff = spec[i].text
      ? collator.compare(String(x), String(y))
      : x < y
        ? -1
        : x > y
          ? 1
          : 0;
    if (diff) return diff * spec[i].dir;
  }
  return 0;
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
  options: Context & {
    view?: ProjectListView;
    cursor?: ProjectListCursor | null;
    limit: number;
  },
): ProjectListPage {
  const { now, timeZone, view = DEFAULT_VIEW } = options;
  const today = getCalendarDay(now, timeZone);
  const searching = filters.query !== "";
  const monthField = getMonthField(view.sort);

  const searched: Dated[] = [];
  for (const item of all) {
    const match = fuzzyMatch(item.name, filters.query);
    if (!match) continue;
    let group: string = item.status;
    if (view.group === "month") {
      const day = getCalendarDay(parseDbDate(item[monthField]), timeZone);
      group = `${day.year}-${String(day.month).padStart(2, "0")}`;
    }
    searched.push({
      ...item,
      ...match,
      ...getProjectDates(item, today, timeZone),
      group,
    });
  }

  const spec = getKeySpec(view, searching);
  const matching = searched
    .filter((item) => matchesFilters(item, filters))
    .map((item) => ({ item, key: getKey(item, view, searching) }))
    .sort((a, b) => compareKeys(a.key, b.key, spec));

  // Resume after the cursor's position, not at an offset, so projects added
  // or deleted between batches cause no gaps or repeats.
  const cursor = options.cursor;
  const start = cursor
    ? matching.findIndex(({ key }) => compareKeys(key, cursor, spec) > 0)
    : 0;
  const page = start === -1 ? [] : matching.slice(start, start + options.limit);
  const last = page[page.length - 1];
  const hasMore = start !== -1 && start + page.length < matching.length;

  // Each option's count ignores its own filter, so the menu still shows how
  // many projects the other options would match.
  const facetBase = (patch: Partial<ProjectListFilters>) =>
    searched.filter((item) => matchesFilters(item, { ...filters, ...patch }));

  return {
    items: page.map(
      ({ item: { id, name, status, createdAt, updatedAt, hits, group } }) => ({
        id,
        name,
        status,
        createdAt,
        updatedAt,
        hits,
        group,
      }),
    ),
    nextCursor: hasMore && last ? last.key : null,
    total: all.length,
    matching: matching.length,
    groupCounts: countBy(matching.map(({ item }) => item.group)),
    facets: {
      status: countBy(facetBase({ statuses: [] }).map((i) => i.status)),
      updated: countBy(facetBase({ updated: null }).map((i) => i.updated)),
      created: countBy(facetBase({ created: null }).map((i) => i.created)),
    },
  };
}
