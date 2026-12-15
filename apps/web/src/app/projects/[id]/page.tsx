import { redirect } from "next/navigation";
import { CounterTitle } from "@/components/CounterTitle";
import { getCurrentUser } from "@/features/auth/server";
import { CounterWithToolbar } from "@/features/counter/server";
import { getProjectById } from "@/features/projects/server";

export default async function Project({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const urlParams = await params;
  const project = await getProjectById(parseInt(urlParams.id), user.id);

  return (
    <>
      <CounterTitle projectName={project.name} />
      <main className="grid px-6 pt-4">
        <CounterWithToolbar project={project} />
      </main>
    </>
  );
}
