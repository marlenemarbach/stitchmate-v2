// Turns a SQLite timestamp (UTC, no zone) into a Date. Use for every date read from the database.
export function parseDbDate(value: string): Date {
  const iso = value.includes("T") ? value : value.replace(" ", "T");
  return new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : `${iso}Z`);
}

const calendarFormatters = new Map<string, Intl.DateTimeFormat>();

// One cached formatter per time zone; creating one per call is slow.
function getCalendarFormatter(timeZone: string) {
  let formatter = calendarFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    calendarFormatters.set(timeZone, formatter);
  }
  return formatter;
}

export type CalendarDay = {
  year: number;
  month: number;
  day: number;
  index: number;
};

// The calendar day of a date in a time zone. Use to compare or group dates by day.
export function getCalendarDay(date: Date, timeZone: string): CalendarDay {
  const [year, month, day] = getCalendarFormatter(timeZone)
    .format(date)
    .split("-")
    .map(Number);
  return {
    year,
    month,
    day,
    index: Date.UTC(year, month - 1, day) / 86_400_000,
  };
}

// Whole calendar days between date and now, so 23:59 yesterday counts as 1 day.
export function getCalendarDaysAgo(date: Date, now: Date, timeZone: string) {
  return (
    getCalendarDay(now, timeZone).index - getCalendarDay(date, timeZone).index
  );
}

const formatters = new Map<
  string,
  Intl.DateTimeFormat | Intl.RelativeTimeFormat
>();

// One cached Intl formatter per locale, time zone and style.
function getFormatter<T extends Intl.DateTimeFormat | Intl.RelativeTimeFormat>(
  key: string,
  create: () => T,
): T {
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = create();
    formatters.set(key, formatter);
  }
  return formatter as T;
}

// Turns a date into a user-friendly label in the given locale: "today", "yesterday", "Monday", "1 week ago", "Aug 12" or "Aug 12, 2025".
export function formatRelativeDate(
  date: Date,
  now: Date,
  timeZone: string,
  locale = "en",
) {
  const days = getCalendarDaysAgo(date, now, timeZone);
  if (days <= 1) {
    return getFormatter(
      `${locale}|days`,
      () => new Intl.RelativeTimeFormat(locale, { numeric: "auto" }),
    ).format(-Math.max(days, 0), "day");
  }
  if (days < 7) {
    return getFormatter(
      `${locale}|${timeZone}|weekday`,
      () => new Intl.DateTimeFormat(locale, { weekday: "long", timeZone }),
    ).format(date);
  }
  if (days === 7) {
    return getFormatter(
      `${locale}|weeks`,
      () => new Intl.RelativeTimeFormat(locale, { numeric: "always" }),
    ).format(-1, "week");
  }
  const sameYear =
    getCalendarDay(date, timeZone).year === getCalendarDay(now, timeZone).year;
  return getFormatter(
    `${locale}|${timeZone}|${sameYear}`,
    () =>
      new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        year: sameYear ? undefined : "numeric",
        timeZone,
      }),
  ).format(date);
}
