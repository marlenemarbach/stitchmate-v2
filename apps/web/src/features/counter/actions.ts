"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import z from "zod";
import { getAuthenticatedUser } from "@/features/auth/server";
import {
  type ProjectActionResponse,
  type SubCounter,
} from "@/features/projects";
import { getProjectById } from "@/features/projects/server";
import { type ActionResponse } from "@/shared/actionResponse";
import { updateProjectCountById, updateSubCounterById } from "./queries";

const SubCounterSchema = z.object({
  interval: z.coerce.number().gte(1).lte(99),
  startRow: z.coerce.number().gte(1),
  active: z.boolean(),
});

export async function updateProjectCount(
  direction: 1 | -1,
  projectId: number,
): Promise<ProjectActionResponse> {
  if (direction !== 1 && direction !== -1)
    return {
      success: false,
      message: "invalid direction",
      error: "invalid direction",
    };

  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  const result = await updateProjectCountById(direction, projectId, user.id);
  if (!result) notFound();

  revalidatePath("projects");

  return {
    success: true,
    message: "update successful",
  };
}

export async function updateSubCounter(
  projectId: number,
  data: Partial<SubCounter>,
): Promise<ActionResponse & { subCounter?: SubCounter }> {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  const project = await getProjectById(projectId, user.id);
  if (!project || !project.subCounter) notFound();

  const validationResult = SubCounterSchema.partial().safeParse({
    interval: data.interval,
    startRow: data.startRow,
    active: data.active,
  });

  if (!validationResult.success) {
    return {
      success: false,
      message: "Validaton Failed",
      errors: z.flattenError(validationResult.error).fieldErrors,
    };
  }

  const updatedSubCounter = await updateSubCounterById(
    project.id,
    validationResult.data,
  );

  if (!updatedSubCounter) {
    return {
      success: false,
      message: "Failed to update subcounter",
      error: "failed",
    };
  }

  revalidatePath("projects");

  return {
    success: true,
    message: "Updated subcounter successfully",
    subCounter: updatedSubCounter,
  };
}
