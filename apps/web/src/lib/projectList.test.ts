import { describe, expect, test } from "bun:test";
import {
  type ProjectListItem,
  formatMonthGroup,
  getCreatedAtLabel,
} from "./projectList";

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

describe("getCreatedAtLabel", () => {
  test("describes when a project was created", () => {
    expect(getCreatedAtLabel(projects[6], now, tz)).toBe("created Tuesday");
    expect(getCreatedAtLabel(projects[3], now, tz)).toBe("created Feb 1, 2024");
  });
});

describe("formatMonthGroup", () => {
  test("names the month, with the year once it is a year or more ago", () => {
    expect(formatMonthGroup("2026-12", now, tz)).toBe("December");
    expect(formatMonthGroup("2026-01", now, tz)).toBe("January");
    expect(formatMonthGroup("2025-12", now, tz)).toBe("December 2025");
    expect(formatMonthGroup("2023-03", now, tz)).toBe("March 2023");
  });
});
