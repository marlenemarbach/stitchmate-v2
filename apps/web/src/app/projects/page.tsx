import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/features/auth/server";
import { ProjectListPanel, ProjectsHome } from "@/features/project-list";
import { getLastTouchedProject } from "@/features/projects/server";

export default async function ProjectsPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  const lastTouched = await getLastTouchedProject(user.id);

  return (
    <>
      <ProjectListPanel variant="page" className="lg:hidden" />
      <ProjectsHome continueWith={lastTouched} className="hidden lg:flex" />
    </>
  );
}
