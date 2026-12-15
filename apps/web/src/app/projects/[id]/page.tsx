import { notFound } from "next/navigation";
import { CounterWithToolbar } from "@/features/counter/components/CounterWithToolbar";
import { getProjectById } from "@/features/projects/queries/projectQueries";
import { CounterTitle } from "./_components/CounterTitle";

export default async function Project({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProjectById(Number(id));
  if (!project) notFound();

  return (
    <>
      <CounterTitle projectName={project.name} />
      <main className="grid px-6 pt-4">
        <CounterWithToolbar project={project} />
      </main>
    </>
  );
}
