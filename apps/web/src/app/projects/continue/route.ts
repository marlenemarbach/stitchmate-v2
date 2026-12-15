import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/features/auth/server";
import { OPEN_LIST_PARAM } from "@/features/project-list";
import { getLastTouchedProject } from "@/features/projects/server";

// A route handler instead of a page, so the projects layout first mounts on the final URL and can read OPEN_LIST_PARAM.
export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  // TODO: store a `users.last_project_id` pointer so opening a project also counts.
  const lastTouched = await getLastTouchedProject(user.id);
  redirect(
    lastTouched
      ? `/projects/${lastTouched.id}`
      : `/projects?${OPEN_LIST_PARAM}`,
  );
}
