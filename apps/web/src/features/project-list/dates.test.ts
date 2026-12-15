import { describe, expect, test } from "bun:test";
import { formatRelativeDate, getCalendarDaysAgo, parseDbDate } from "./dates";

const now = new Date("2026-12-07T10:00:00Z");
const tz = "Europe/Berlin";

describe("parseDbDate", () => {
  test("reads SQLite timestamps as UTC", () => {
    expect(parseDbDate("2026-12-06 23:30:00").toISOString()).toBe(
      "2026-12-06T23:30:00.000Z",
    );
  });
});

describe("getCalendarDaysAgo", () => {
  test("counts calendar days in the user's time zone", () => {
    expect(
      getCalendarDaysAgo(parseDbDate("2026-12-06 23:30:00"), now, tz),
    ).toBe(0);
    expect(
      getCalendarDaysAgo(parseDbDate("2026-12-06 23:30:00"), now, "UTC"),
    ).toBe(1);
  });
});

describe("formatRelativeDate", () => {
  const at = (iso: string) => new Date(iso);

  test("names recent days", () => {
    expect(formatRelativeDate(at("2026-12-07T08:00:00Z"), now, tz)).toBe(
      "today",
    );
    expect(formatRelativeDate(at("2026-12-06T08:00:00Z"), now, tz)).toBe(
      "yesterday",
    );
    expect(formatRelativeDate(at("2026-12-01T08:00:00Z"), now, tz)).toBe(
      "Tuesday",
    );
    expect(formatRelativeDate(at("2026-11-30T08:00:00Z"), now, tz)).toBe(
      "1 week ago",
    );
  });

  test("shows the date from 8 days on, with the year for earlier years", () => {
    expect(formatRelativeDate(at("2026-11-29T08:00:00Z"), now, tz)).toBe(
      "Nov 29",
    );
    expect(formatRelativeDate(at("2025-08-12T08:00:00Z"), now, tz)).toBe(
      "Aug 12, 2025",
    );
  });

  test("uses the weekday across New Year", () => {
    const newYear = at("2027-01-02T10:00:00Z");
    expect(formatRelativeDate(at("2026-12-30T08:00:00Z"), newYear, tz)).toBe(
      "Wednesday",
    );
  });

  test("follows the locale", () => {
    expect(formatRelativeDate(at("2026-12-06T08:00:00Z"), now, tz, "de")).toBe(
      "gestern",
    );
    expect(formatRelativeDate(at("2026-12-01T08:00:00Z"), now, tz, "de")).toBe(
      "Dienstag",
    );
    expect(formatRelativeDate(at("2025-08-12T08:00:00Z"), now, tz, "de")).toBe(
      "12. Aug. 2025",
    );
  });
});
