import { redirect } from "next/navigation";
import { GuestUserToast } from "@/features/auth/components/GuestUserToast";
import { getAuthenticatedUser } from "@/features/auth/queries/authQueries";
import { ProjectListProvider } from "@/features/project-list/contexts/ProjectListContext";
import { ProjectSidebar } from "@/features/project-list/components/ProjectSidebar";
import { getProjectListVersion } from "@/features/project-list/queries/projectListQueries";
import { Header } from "./_components/Header";

export default async function ProjectLayout({
  children,
}: React.PropsWithChildren) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  const version = await getProjectListVersion(user.id);

  return (
    <ProjectListProvider version={version}>
      <div className="flex h-dvh flex-col">
        <Header isGuest={user.role === "guest"} />
        <div className="flex min-h-0 flex-1">
          <ProjectSidebar />
          <div className="relative flex min-w-0 flex-1 flex-col overflow-y-auto [contain:layout]">
            {children}
          </div>
        </div>
      </div>
      <GuestUserToast />
    </ProjectListProvider>
  );
}
