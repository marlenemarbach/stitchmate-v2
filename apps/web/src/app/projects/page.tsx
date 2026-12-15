import { ProjectListPanel, ProjectsHome } from "@/features/project-list";
import { getLastTouchedProject } from "@/features/projects/server";

export default async function ProjectsPage() {
  const lastTouched = await getLastTouchedProject();

  return (
    <>
      <ProjectListPanel variant="page" className="lg:hidden" />
      <ProjectsHome continueWith={lastTouched} className="hidden lg:flex" />
    </>
  );
}
