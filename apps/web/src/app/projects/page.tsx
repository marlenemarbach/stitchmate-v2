import { ProjectListPanel } from "@/features/project-list/components/ProjectListPanel";
import { ProjectsHome } from "@/features/project-list/components/ProjectsHome";
import { getLastTouchedProject } from "@/features/projects/queries/projectQueries";

export default async function ProjectsPage() {
  const lastTouched = await getLastTouchedProject();

  return (
    <>
      <ProjectListPanel variant="page" className="lg:hidden" />
      <ProjectsHome continueWith={lastTouched} className="hidden lg:flex" />
    </>
  );
}
