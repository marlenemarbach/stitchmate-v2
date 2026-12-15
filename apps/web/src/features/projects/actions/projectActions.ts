"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import z from "zod";
import { type ActionResponse } from "@/shared/actionResponse";
import {
  type ProjectData,
  ProjectSchema,
  type SubCounterData,
  SubCounterSchema,
} from "../lib/projectSchema";
import {
  createProjectWithSubCounter,
  deleteProjectById,
  updateProjectById,
  updateProjectCountById,
  updateSubCounterByProjectId,
} from "../queries/projectQueries";
import {
  type ProjectActionResponse,
  type ProjectStatus,
  type SubCounter,
} from "../types/project";

// The layout too, because the project list in the sidebar shows this data.
function refreshProjects() {
  revalidatePath("/projects", "layout");
}

function validationFailed(error: z.ZodError): ActionResponse {
  return {
    success: false,
    message: "Validation failed",
    errors: z.flattenError(error).fieldErrors,
  };
}

export async function createProject(data: {
  name: string;
  status: ProjectStatus;
}): Promise<ProjectActionResponse> {
  const validated = ProjectSchema.pick({ name: true, status: true }).safeParse(
    data,
  );
  if (!validated.success) return validationFailed(validated.error);

  const { name, status } = validated.data;
  const project = await createProjectWithSubCounter(name, status);
  refreshProjects();

  return { success: true, message: "Project created successfully", project };
}

export async function updateProject(
  data: Partial<ProjectData>,
  projectId: number,
): Promise<ProjectActionResponse> {
  const validated = ProjectSchema.partial().safeParse(data);
  if (!validated.success) return validationFailed(validated.error);

  const project = await updateProjectById(projectId, validated.data);
  if (!project) notFound();
  refreshProjects();

  return { success: true, message: "Project updated successfully", project };
}

export async function updateProjectCount(
  direction: 1 | -1,
  projectId: number,
): Promise<ProjectActionResponse> {
  if (direction !== 1 && direction !== -1) {
    return {
      success: false,
      message: "invalid direction",
      error: "invalid direction",
    };
  }

  const project = await updateProjectCountById(projectId, direction);
  if (!project) notFound();
  refreshProjects();

  return { success: true, message: "update successful" };
}

export async function updateSubCounter(
  projectId: number,
  data: Partial<SubCounterData>,
): Promise<ActionResponse & { subCounter?: SubCounter }> {
  const validated = SubCounterSchema.partial().safeParse(data);
  if (!validated.success) return validationFailed(validated.error);

  const subCounter = await updateSubCounterByProjectId(
    projectId,
    validated.data,
  );
  if (!subCounter) notFound();
  refreshProjects();

  return {
    success: true,
    message: "Updated subcounter successfully",
    subCounter,
  };
}

export async function deleteProject(
  projectId: number,
): Promise<ActionResponse> {
  const deleted = await deleteProjectById(projectId);
  if (!deleted) {
    return {
      success: false,
      message: "Error deleting project",
      error: "failed",
    };
  }
  refreshProjects();

  return { success: true, message: "Project deleted successfully" };
}
