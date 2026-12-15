// Kept out of schema.ts so client components can import it without pulling in Drizzle.
export const PROJECT_STATUSES = [
  "planned",
  "wip",
  "completed",
  "frogged",
] as const;
