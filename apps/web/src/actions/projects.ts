"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import z from "zod";
import { getCurrentUser } from "@/features/auth/server";
import {
  createProjectByUserId,
  deleteProjectById,
  getProjectById,
  updateProjectById,
} from "@/lib/projectQueries";
import { type ProjectData, ProjectSchema } from "@/lib/projectSchema";
import {
  type ProjectActionResponse,
  type ProjectStatus,
} from "@/lib/projectTypes";
import { type ActionResponse } from "@/shared/actionResponse";

export async function createProject(data: {
  name: string;
  status: ProjectStatus;
}): Promise<ProjectActionResponse> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const validatedFields = ProjectSchema.pick({
    name: true,
    status: true,
  }).safeParse(data);

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Validation failed",
      errors: z.flattenError(validatedFields.error).fieldErrors,
    };
  }

  const { name, status } = validatedFields.data;
  const newProject = await createProjectByUserId(user.id, name, status);

  if (!newProject) {
    return {
      success: false,
      message: "Project could not be created.",
      error: "failed",
    };
  }

  revalidatePath("/projects", "layout");

  return {
    success: true,
    message: "Project created successfully",
    project: newProject,
  };
}

export async function updateProject(
  data: Partial<ProjectData>,
  projectId: number,
): Promise<ProjectActionResponse> {
  const validationResult = ProjectSchema.partial().safeParse(data);

  if (!validationResult.success) {
    return {
      success: false,
      message: "Validation failed",
      errors: z.flattenError(validationResult.error).fieldErrors,
    };
  }

  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const project = await getProjectById(projectId, user.id);
  if (!project) notFound();

  const updatedProject = await updateProjectById(
    validationResult.data,
    projectId,
    user.id,
  );

  if (!updatedProject) {
    return {
      success: false,
      message: "Failed to update project",
      error: "failed",
    };
  }
  revalidatePath("/projects", "layout");

  return {
    success: true,
    message: "Project updated successfully",
    project: updatedProject,
  };
}

export async function deleteProject(
  projectId: number,
): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user) redirect("./login");

  const deletedProject = await deleteProjectById(projectId, user.id);

  if (!deletedProject) {
    return {
      success: false,
      message: "Error deleting project",
      error: "failed",
    };
  }
  revalidatePath("/projects", "layout");
  return {
    success: true,
    message: "Project deleted successfully",
  };
}
