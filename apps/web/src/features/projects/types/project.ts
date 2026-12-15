import type { InferSelectModel } from "drizzle-orm";
import { type ActionResponse } from "@/shared/actionResponse";
import { type projects, type subCounters } from "@/shared/db/schema";

export type Project = InferSelectModel<typeof projects>;
export type ProjectStatus = Project["status"];
export type SubCounter = InferSelectModel<typeof subCounters>;

export type ProjectWithSubCounter = Project & {
  subCounter: SubCounter;
};

export type ProjectActionResponse = ActionResponse & {
  project?: ProjectWithSubCounter | Project;
};
