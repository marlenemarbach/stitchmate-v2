"use client";

import { use, useRef, useState } from "react";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@stitchmate/ui/SegmentedControl";
import { cva } from "class-variance-authority";
import { LayoutGrid, List } from "lucide-react";
import { Project } from "@/lib/types";
import { CreateProjectDialog } from "./CreateProjectDialog";
import { ProjectListItem, type ProjectListLayout } from "./ProjectListItem";
import { ProjectOrderButtons } from "./ProjectOrderButtons";
import { PatternSmall } from "./svg/PatternSmall";

const projectListHeaderVariants = cva(
  "fixed top-28 w-full max-w-2xl items-start bg-background mask-b-from-80% mask-b-to-90% py-2",
  {
    variants: {
      layout: {
        list: "col-span-4 grid grid-cols-[auto_auto_1fr] sm:grid-cols-[1fr_6rem_8.3rem_3rem]",
        cards: "flex gap-6 px-4",
      },
    },
  },
);

const projectListContentVariants = cva("mt-40 grid w-full overflow-y-auto", {
  variants: {
    layout: {
      list: "col-span-2 grid-cols-subgrid grid-rows-2 sm:col-span-4 sm:mb-16 sm:grid-rows-1",
      cards:
        "col-span-full grid-cols-2 gap-3 px-4 py-px sm:mb-16 sm:grid-cols-3 sm:gap-4",
    },
  },
});

export function ProjectList({ projects }: { projects: Promise<Project[]> }) {
  const allProjects = use(projects);

  const [layout, setLayout] = useState<ProjectListLayout>("cards");
  const contentRef = useRef<HTMLDivElement>(null);

  function handleUpAndDownArrowKeys(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;

    if (!contentRef.current) return;

    const listItems = Array.from(
      contentRef.current.querySelectorAll<HTMLElement>("[data-list-item]"),
    );
    const index = listItems.indexOf(document.activeElement as HTMLElement);

    if (e.key === "ArrowDown") {
      listItems[index + 1]?.focus();
    } else {
      listItems[index - 1]?.focus();
    }
  }

  return (
    <>
      <div className="fixed top-14 flex w-screen items-center justify-between bg-background px-4 py-3">
        <h1 className="text-lg font-medium">My Projects</h1>
        <div className="flex items-center gap-3">
          {allProjects.length > 0 && (
            <SegmentedControl
              aria-label="Project layout"
              className="h-fit py-1"
              value={layout}
              onValueChange={(value) => setLayout(value as ProjectListLayout)}
            >
              <SegmentedControlItem
                value="list"
                aria-label="List view"
                className="size-7"
              >
                <List />
              </SegmentedControlItem>
              <SegmentedControlItem
                value="cards"
                aria-label="Card view"
                className="size-7"
              >
                <LayoutGrid />
              </SegmentedControlItem>
            </SegmentedControl>
          )}
          <CreateProjectDialog />
        </div>
      </div>

      {/* -------------- main grid -------------- */}
      <div className="grid w-full max-w-2xl grid-cols-[1fr_auto] sm:grid-cols-[1fr_6rem_8.3rem_3rem]">
        {/* -------------- header -------------- */}
        {allProjects.length > 0 && (
          <div className={projectListHeaderVariants({ layout })}>
            <ProjectOrderButtons />
          </div>
        )}

        {/* -------------- content -------------- */}
        {!allProjects.length ? (
          <div className="col-span-4 flex h-dvh w-full flex-col items-center justify-center gap-3">
            <PatternSmall className="w-10" />
            <p className="text-muted-foreground">No projects yet</p>
          </div>
        ) : (
          <div
            className={projectListContentVariants({ layout })}
            ref={contentRef}
            onKeyDown={(e) => handleUpAndDownArrowKeys(e)}
          >
            {allProjects.map((project) => {
              return (
                <ProjectListItem
                  key={project.id}
                  project={project}
                  layout={layout}
                />
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
