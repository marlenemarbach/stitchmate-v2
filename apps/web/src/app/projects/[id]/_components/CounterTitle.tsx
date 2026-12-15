"use client";

import { ChevronRight } from "lucide-react";
import { useProjectList } from "@/features/project-list/contexts/ProjectListContext";
import { Link } from "@/shared/ui/Link";
import { cn } from "@/shared/utils";

export function CounterTitle({ projectName }: { projectName?: string }) {
  const { sidebarOpen } = useProjectList();
  return (
    <div className={cn("flex gap-1 p-4", sidebarOpen && "lg:hidden")}>
      <Link href="/projects" className="flex items-center gap-1">
        Projects <ChevronRight className="size-3 stroke-2" />
      </Link>
      <span className="font-medium">{projectName}</span>
    </div>
  );
}
