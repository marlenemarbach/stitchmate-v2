import { describe, expect, test } from "bun:test";
import {
  EMPTY_FILTERS,
  type ProjectListCursor,
  type ProjectListFilters,
  type ProjectListItem,
  type ProjectListView,
} from "./projectList";
import { queryProjectList } from "./projectListQuery";

const now = new Date("2026-12-07T10:00:00Z");
const tz = "Europe/Berlin";

let nextId = 1;
function project(
  name: string,
  status: ProjectListItem["status"],
  createdAt: string,
  updatedAt = createdAt,
): ProjectListItem {
  return { id: nextId++, name, status, createdAt, updatedAt };
}

const projects = [
  project(
    "Herringbone Cardigan",
    "wip",
    "2026-10-01 08:00:00",
    "2026-12-07 08:00:00",
  ),
  project("Fair Isle Mittens", "wip", "2026-11-20 08:00:00"),
  project("Sock Yarn Shawl", "planned", "2026-09-01 12:00:00"),
  project(
    "Faroese Shawl",
    "completed",
    "2024-02-01 10:00:00",
    "2024-05-01 12:00:00",
  ),
  project("Garter Stitch Blanket", "completed", "2023-01-01 10:00:00"),
  project("Baby Blanket", "frogged", "2026-06-01 12:00:00"),
  project("Colorwork Hat", "planned", "2026-12-01 10:00:00"),
  project("Cabled Beanie", "wip", "2025-11-01 10:00:00"),
];

describe("queryProjectList", () => {
  const options = { now, timeZone: tz, limit: 3 };

  test("orders by status, then newest created first", () => {
    const page = queryProjectList(projects, EMPTY_FILTERS, {
      ...options,
      limit: 20,
    });
    expect(page.items.map((p) => p.name)).toEqual([
      "Fair Isle Mittens",
      "Herringbone Cardigan",
      "Cabled Beanie",
      "Colorwork Hat",
      "Sock Yarn Shawl",
      "Faroese Shawl",
      "Garter Stitch Blanket",
      "Baby Blanket",
    ]);
    expect(page.nextCursor).toBeNull();
  });

  test("pages with a cursor, without gaps or repeats", () => {
    const seen: string[] = [];
    let cursor = null;
    do {
      const page = queryProjectList(projects, EMPTY_FILTERS, {
        ...options,
        cursor,
      });
      seen.push(...page.items.map((p) => p.name));
      cursor = page.nextCursor;
    } while (cursor);
    expect(seen).toHaveLength(projects.length);
    expect(new Set(seen).size).toBe(projects.length);
  });

  test("counting a row doesn't move a project", () => {
    const first = queryProjectList(projects, EMPTY_FILTERS, options);
    const counted = projects.map((p) =>
      p.name === "Cabled Beanie"
        ? { ...p, updatedAt: "2026-12-07 09:59:00" }
        : p,
    );
    const again = queryProjectList(counted, EMPTY_FILTERS, options);
    expect(again.items.map((p) => p.id)).toEqual(first.items.map((p) => p.id));
  });

  test("counts every status section, also unloaded ones", () => {
    const page = queryProjectList(projects, EMPTY_FILTERS, options);
    expect(page.items).toHaveLength(3);
    expect(page.groupCounts).toEqual({
      wip: 3,
      planned: 2,
      completed: 2,
      frogged: 1,
    });
    expect(page.facets.updated).toEqual({ "30d": 3, months: 2, older: 3 });
  });

  test("filters by status, last update and created year with counts per option", () => {
    const page = queryProjectList(
      projects,
      { ...EMPTY_FILTERS, statuses: ["completed"], updated: "older" },
      { ...options, limit: 20 },
    );
    expect(page.items.map((p) => p.name)).toEqual([
      "Faroese Shawl",
      "Garter Stitch Blanket",
    ]);
    expect(page.matching).toBe(2);
    expect(page.total).toBe(projects.length);
    expect(page.facets.status).toEqual({ completed: 2, wip: 1 });
    expect(page.facets.created).toEqual({ "2024": 1, "2023": 1 });

    const byYear = queryProjectList(
      projects,
      { ...EMPTY_FILTERS, created: "2025" },
      { ...options, limit: 20 },
    );
    expect(byYear.items.map((p) => p.name)).toEqual(["Cabled Beanie"]);
  });

  test("ranks search matches first and returns matched letters", () => {
    const page = queryProjectList(
      projects,
      { ...EMPTY_FILTERS, query: "shawl" },
      { ...options, limit: 20 },
    );
    expect(page.items.map((p) => p.name)).toEqual([
      "Sock Yarn Shawl",
      "Faroese Shawl",
    ]);
    expect(page.items[0].hits).toEqual([10, 11, 12, 13, 14]);
  });
});

describe("queryProjectList with a view", () => {
  const all = (view: ProjectListView) =>
    queryProjectList(projects, EMPTY_FILTERS, {
      now,
      timeZone: tz,
      view,
      limit: 20,
    });

  test("sorts by name within status groups", () => {
    const page = all({ sort: "name", order: "asc", group: "status" });
    expect(page.items.map((p) => p.name)).toEqual([
      "Cabled Beanie",
      "Fair Isle Mittens",
      "Herringbone Cardigan",
      "Colorwork Hat",
      "Sock Yarn Shawl",
      "Faroese Shawl",
      "Garter Stitch Blanket",
      "Baby Blanket",
    ]);
  });

  test("groups by the month of the sorted date, oldest first", () => {
    const page = all({ sort: "created", order: "asc", group: "month" });
    expect(page.items.map((p) => p.group)).toEqual([
      "2023-01",
      "2024-02",
      "2025-11",
      "2026-06",
      "2026-09",
      "2026-10",
      "2026-11",
      "2026-12",
    ]);
    expect(page.groupCounts["2026-12"]).toBe(1);
  });

  test("groups by last updated month when sorted by name, newest month first", () => {
    const page = all({ sort: "name", order: "asc", group: "month" });
    expect(page.items.slice(0, 2).map((p) => [p.group, p.name])).toEqual([
      ["2026-12", "Colorwork Hat"],
      ["2026-12", "Herringbone Cardigan"],
    ]);
    expect(page.groupCounts["2024-05"]).toBe(1);
  });

  test("pages through every view without gaps or repeats", () => {
    const views: ProjectListView[] = [
      { sort: "updated", order: "desc", group: "month" },
      { sort: "name", order: "desc", group: "status" },
      { sort: "created", order: "asc", group: "status" },
    ];
    for (const view of views) {
      const seen: number[] = [];
      let cursor: ProjectListCursor | null = null;
      do {
        const page = queryProjectList(projects, EMPTY_FILTERS, {
          now,
          timeZone: tz,
          view,
          cursor,
          limit: 3,
        });
        seen.push(...page.items.map((p) => p.id));
        cursor = page.nextCursor;
      } while (cursor);
      expect(seen).toEqual(all(view).items.map((p) => p.id));
    }
  });
});

describe("queryProjectList with 1000 projects", () => {
  const statuses = ["planned", "wip", "completed", "frogged"] as const;
  const day = (i: number) =>
    new Date(Date.UTC(2021, 0, 1) + i * 2 * 86_400_000)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");
  const many: ProjectListItem[] = Array.from({ length: 1000 }, (_, i) => ({
    id: i + 1,
    name: `Project ${i} ${i % 2 ? "Shawl" : "Sweater"}`,
    status: statuses[i % 4],
    createdAt: day(i),
    updatedAt: day(i + 10),
  }));

  test("answers a page well under 100 ms", () => {
    const cases: ProjectListFilters[] = [
      EMPTY_FILTERS,
      { ...EMPTY_FILTERS, query: "shwal" },
      { ...EMPTY_FILTERS, statuses: ["wip"], updated: "older" },
    ];
    for (const filters of cases) {
      const start = performance.now();
      const page = queryProjectList(many, filters, {
        now,
        timeZone: tz,
        limit: 30,
      });
      const ms = performance.now() - start;
      expect(page.items.length).toBeGreaterThan(0);
      expect(ms).toBeLessThan(100);
    }
  });
});
