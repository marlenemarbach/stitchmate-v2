import { redirect } from "next/navigation";
import { ProjectListPanel } from "@/components/project-list/ProjectListPanel";
import { ProjectsHome } from "@/components/project-list/ProjectsHome";
import { getLastTouchedProject } from "@/lib/projectQueries";
import { getCurrentUser } from "@/lib/userQueries";

export default async function ProjectsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const lastTouched = await getLastTouchedProject(user.id);

  return (
    <>
      <ProjectListPanel variant="page" className="lg:hidden" />
      <ProjectsHome continueWith={lastTouched} className="hidden lg:flex" />
    </>
  );
}
