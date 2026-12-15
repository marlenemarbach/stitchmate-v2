"use client";

import { Button } from "@design-system/Button";
import { SidebarIcon } from "@design-system/SidebarIcon";
import { useProjectList } from "../contexts/ProjectListContext";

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
