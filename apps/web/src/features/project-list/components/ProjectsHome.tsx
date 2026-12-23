"use client";

import { Button } from "@design-system/Button";
import { CreateProjectDialog } from "@/features/projects/components/CreateProjectDialog";
import { LinkButton } from "@/shared/ui/LinkButton";
import { PatternSmall } from "@/shared/ui/PatternSmall";
import { cn } from "@/shared/utils";
import { useProjectList } from "../contexts/ProjectListContext";

export function ProjectsHome({
  continueWith,
  className,
}: {
  continueWith: { id: number; name: string } | null;
  className?: string;
}) {
  const { list, sidebarOpen, setSidebarOpen } = useProjectList();
  const total = list.summary?.total;

  const showList = !sidebarOpen && (
    <Button variant="secondary" onClick={() => setSidebarOpen(true)}>
      Show project list
    </Button>
  );

  return (
    <div
      className={cn(
        "h-full flex-col items-center justify-center gap-4 px-8 text-center",
        className,
      )}
    >
      <PatternSmall className="w-12" />
      {continueWith ? (
        <>
          <h1 className="text-2xl font-semibold">Pick a project</h1>
          <p className="max-w-sm text-pretty text-muted-foreground">
            Choose a project from the list, or search for one with ⌘K.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <LinkButton href={`/projects/${continueWith.id}`}>
              Continue {continueWith.name}
            </LinkButton>
            {showList}
          </div>
        </>
      ) : total === 0 ? (
        <>
          <h1 className="text-2xl font-semibold">Start your first project</h1>
          <p className="max-w-sm text-pretty text-muted-foreground">
            Give it a name, then count each row as you knit. Every row is saved,
            so you can put it down and pick it up anytime.
          </p>
          <CreateProjectDialog />
        </>
      ) : total !== undefined ? (
        <>
          <h1 className="text-2xl font-semibold">Nothing on the needles</h1>
          <p className="max-w-sm text-pretty text-muted-foreground">
            All your projects are completed or frogged. Start a new one, or open
            one from the list.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <CreateProjectDialog />
            {showList}
          </div>
        </>
      ) : null}
    </div>
  );
}
