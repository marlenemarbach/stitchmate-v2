"use client";

import { Button } from "@stitchmate/ui/Button";
import { SidebarIcon } from "@stitchmate/ui/SidebarIcon";
import { useProjectList } from "@/components/project-list/ProjectListContext";

export function SidebarToggle() {
  const { sidebarOpen, setSidebarOpen } = useProjectList();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={sidebarOpen ? "Hide project list" : "Show project list"}
      aria-expanded={sidebarOpen}
      aria-controls="project-sidebar"
      className="hidden aria-expanded:bg-foreground/8 lg:inline-flex"
      onClick={() => setSidebarOpen(!sidebarOpen)}
    >
      <SidebarIcon open={sidebarOpen} />
    </Button>
  );
}
