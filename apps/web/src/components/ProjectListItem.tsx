"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { PencilIcon, TrashIcon } from "@heroicons/react/16/solid";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@stitchmate/ui/ContextMenu";
import { StatusBadge } from "@stitchmate/ui/StatusBadge";
import { cva } from "class-variance-authority";
import { toast } from "sonner";
import { updateProject } from "@/actions/projects";
import { PROJECT_STATUSES } from "@/lib/constants";
import { type Project, ProjectStatus } from "@/lib/types";
import { calculateTimeSince } from "@/lib/utils";
import { DeleteProjectDialog } from "./DeleteProjectDialog";
import { EditProjectDialog } from "./EditProjectDialog";
import { ProjectDropdownMenu } from "./ProjectDropdownMenu";
import { ProjectStatusMenu } from "./ProjectStatusMenu";

export type ProjectListLayout = "list" | "cards";

const projectListItemVariants = cva(
  "cursor-default focus-visible:outline-none",
  {
    variants: {
      layout: {
        list: "col-span-2 grid min-h-11 grid-cols-subgrid items-center gap-x-2 gap-y-1 border-b border-border/50 px-4 py-3 focus-visible:bg-foreground/3 sm:col-span-4 sm:rounded-full sm:border-none sm:py-2 sm:focus-within:bg-foreground/3 sm:hover:bg-foreground/3 sm:has-[[data-state=open]]:bg-foreground/3",
        cards:
          "flex min-h-28 flex-col justify-between gap-3 rounded-xl p-4 elevation-subtle elevation-hover focus-visible:inset-ring-[1.5px] focus-visible:ring-ring",
      },
    },
  },
);

export function ProjectListItem({
  project,
  layout,
}: {
  project: Project;
  layout: ProjectListLayout;
}) {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [isPending, startTransition] = useTransition();

  function updateProjectStatus(newStatus: ProjectStatus) {
    if (newStatus === project.status) return;

    startTransition(async () => {
      const data = { status: newStatus };
      try {
        const result = await updateProject(data, project.id);
        if (!result.success) {
          toast.error(`Something went wrong while updating ${project.name}`);
        }
        return;
      } catch (e) {
        console.error("update project status error:", e);
        toast.error(`Something went wrong while updating ${project.name}`);
      }
    });
  }

  const statusMenu = (
    <ProjectStatusMenu
      status={project.status}
      onStatusChange={updateProjectStatus}
      isPending={isPending}
    />
  );
  const timeSince = (
    <p className="mt-0.5 text-sm text-muted-foreground sm:mt-0">
      {calculateTimeSince(project.updatedAt)}
    </p>
  );
  const dropdownMenu = (
    <ProjectDropdownMenu
      status={project.status}
      onStatusChange={updateProjectStatus}
      setShowDeleteDialog={setShowDeleteDialog}
      setShowEditDialog={setShowEditDialog}
    />
  );

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <Link
            className={projectListItemVariants({ layout })}
            href={`/projects/${project.id}`}
            data-list-item
          >
            {layout === "cards" ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium text-balance">{project.name}</h3>
                  <div className="-mt-1.5 -mr-2">{dropdownMenu}</div>
                </div>
                <div className="flex items-center gap-2">
                  {statusMenu}
                  {timeSince}
                </div>
              </>
            ) : (
              <>
                <h3 className="font-medium text-balance">{project.name}</h3>
                <div className="align-center row-start-2 grid grid-cols-[20px_auto] sm:col-span-2 sm:row-start-auto sm:grid-cols-subgrid">
                  {statusMenu}
                  {timeSince}
                </div>
                {dropdownMenu}
              </>
            )}
          </Link>
        </ContextMenuTrigger>

        <ContextMenuContent loop onClick={(e) => e.preventDefault()}>
          <ContextMenuItem onSelect={() => setShowEditDialog(true)}>
            <PencilIcon />
            <span className="col-start-2">Edit...</span>
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuRadioGroup
            value={project.status}
            onValueChange={(value) =>
              updateProjectStatus(value as ProjectStatus)
            }
          >
            <ContextMenuLabel>Status</ContextMenuLabel>
            {PROJECT_STATUSES.map((status) => (
              <ContextMenuRadioItem key={status} value={status}>
                <StatusBadge className="size-4" status={status} />
                {status}
              </ContextMenuRadioItem>
            ))}
          </ContextMenuRadioGroup>
          <ContextMenuSeparator />
          <ContextMenuItem onSelect={() => setShowDeleteDialog(true)}>
            <TrashIcon /> Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      <EditProjectDialog
        project={project}
        open={showEditDialog}
        setOpen={setShowEditDialog}
      />
      <DeleteProjectDialog
        project={project}
        open={showDeleteDialog}
        setOpen={setShowDeleteDialog}
      />
    </>
  );
}
