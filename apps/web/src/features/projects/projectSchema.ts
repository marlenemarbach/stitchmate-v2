import z from "zod";

export const ProjectSchema = z.object({
  name: z
    .string("Please enter a name with at least one character")
    .trim()
    .min(1, "Project name cannot be empty or only whitespace")
    .max(30, "Project name cannot be longer than 30 characters"),
  needleSize: z.string().nullable(),
  count: z.number().gte(1).lte(99),
  direction: z.union([z.literal(1), z.literal(-1)]),
  status: z.enum(["wip", "completed", "frogged", "planned"]),
});

export type ProjectData = z.infer<typeof ProjectSchema>;
