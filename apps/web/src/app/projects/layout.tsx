import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { GuestUserToast, getCurrentUser } from "@/features/auth/server";
import { ProjectListProvider, ProjectSidebar } from "@/features/project-list";
import { getProjectListVersion } from "@/features/project-list/server";

export default async function ProjectLayout({
  children,
}: React.PropsWithChildren) {
  const user = await getCurrentUser();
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
