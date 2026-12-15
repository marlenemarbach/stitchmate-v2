import z from "zod";

export const MIN_COUNT = 1;
export const MAX_COUNT = 99;

export const ProjectSchema = z.object({
  name: z
    .string("Please enter a name with at least one character")
    .trim()
    .min(1, "Project name cannot be empty or only whitespace")
    .max(30, "Project name cannot be longer than 30 characters"),
  count: z.number().gte(MIN_COUNT).lte(MAX_COUNT),
  direction: z.union([z.literal(1), z.literal(-1)]),
  status: z.enum(["wip", "completed", "frogged", "planned"]),
});

export const SubCounterSchema = z.object({
  interval: z.coerce.number().gte(1).lte(99),
  startRow: z.coerce.number().gte(MIN_COUNT).lte(MAX_COUNT),
  active: z.boolean(),
});

export type ProjectData = z.infer<typeof ProjectSchema>;
export type SubCounterData = z.infer<typeof SubCounterSchema>;
