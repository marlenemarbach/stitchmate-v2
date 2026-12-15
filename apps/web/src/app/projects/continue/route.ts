import { redirect } from "next/navigation";
import { OPEN_LIST_PARAM } from "@/features/project-list/lib/projectList";
import { getLastTouchedProject } from "@/features/projects/queries/projectQueries";

// A route handler instead of a page, so the projects layout first mounts on the final URL and can read OPEN_LIST_PARAM.
export async function GET() {
  // TODO: store a `users.last_project_id` pointer so opening a project also counts.
  const lastTouched = await getLastTouchedProject();
  redirect(
    lastTouched
      ? `/projects/${lastTouched.id}`
      : `/projects?${OPEN_LIST_PARAM}`,
  );
}
