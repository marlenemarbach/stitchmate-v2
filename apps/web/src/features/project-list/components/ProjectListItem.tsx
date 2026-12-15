"use client";

import { memo, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
} from "@design-system/ContextMenu";
import { StatusBadge } from "@design-system/StatusBadge";
import { toast } from "sonner";
import { DeleteProjectDialog } from "@/features/projects/components/DeleteProjectDialog";
import { EditProjectDialog } from "@/features/projects/components/EditProjectDialog";
import { type Project, type ProjectStatus } from "@/features/projects/types/project";
import { updateProject } from "@/features/projects/actions/projectActions";
import { PROJECT_STATUSES } from "@/shared/db/projectStatuses";
import { cn } from "@/shared/utils";
import { type ProjectListPageItem, getCreatedAtLabel } from "../lib/projectList";
import { ProjectDropdownMenu } from "./ProjectDropdownMenu";

function HighlightedName({ name, hits }: { name: string; hits: number[] }) {
  if (!hits.length) return name;
  const hit = new Set(hits);
  const parts: { text: string; match: boolean }[] = [];
  for (let i = 0; i < name.length; i++) {
    const match = hit.has(i);
    const last = parts[parts.length - 1];
    if (last && last.match === match) last.text += name[i];
    else parts.push({ text: name[i], match });
  }
  return parts.map((part, i) =>
    part.match ? (
      <span
        key={i}
        className="font-semibold underline decoration-foreground/60 underline-offset-3"
      >
        {part.text}
      </span>
    ) : (
      part.text
    ),
  );
}

export const ProjectListItem = memo(function ProjectListItem({
  project,
  now,
  timeZone,
}: {
  project: ProjectListPageItem;
  now: Date;
  timeZone: string;
}) {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isPending, startTransition] = useTransition();
  const href = `/projects/${project.id}`;
  const isCurrent = usePathname() === href;

  function updateProjectStatus(newStatus: ProjectStatus) {
    if (newStatus === project.status) return;

    startTransition(async () => {
      try {
        const result = await updateProject({ status: newStatus }, project.id);
        if (!result.success) {
          toast.error(`Something went wrong while updating ${project.name}`);
        }
      } catch (e) {
        console.error("update project status error:", e);
        toast.error(`Something went wrong while updating ${project.name}`);
      }
    });
  }

  const created = getCreatedAtLabel(project, now, timeZone);

  const dialogProject = {
    id: project.id,
    name: project.name,
    status: project.status,
  } as Project;

  return (
    <li className="group/item relative [contain-intrinsic-size:auto_3.25rem] [content-visibility:auto]">
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <Link
            href={href}
            aria-current={isCurrent ? "page" : undefined}
            aria-label={`${project.name}, ${project.status}, ${created}`}
            data-list-item
            className={cn(
              "flex min-h-[3.25rem] cursor-default flex-col justify-center gap-0.5 rounded-lg py-1.5 pr-12 pl-3 focus-visible:outline-none",
              "hover:bg-foreground/4 focus-visible:bg-foreground/6 focus-visible:inset-ring-[1.5px] focus-visible:inset-ring-ring",
              "group-has-[[data-state=open]]/item:bg-foreground/4 aria-[current=page]:bg-foreground/10 data-[state=open]:bg-foreground/4",
              isPending && "animate-pulse",
            )}
          >
            <span className="truncate font-medium" aria-hidden>
              <HighlightedName name={project.name} hits={project.hits} />
            </span>
            <span
              className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground"
              aria-hidden
            >
              <StatusBadge
                className="size-3.5 shrink-0"
                status={project.status}
              />
              <span>{project.status}</span>
              <span>·</span>
              <span className="truncate">{created}</span>
            </span>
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

      <div className="absolute inset-y-0 right-1 flex items-center transition-opacity duration-150 ease-[ease] lg:opacity-0 lg:group-focus-within/item:opacity-100 lg:group-hover/item:opacity-100 lg:group-has-[[data-state=open]]/item:opacity-100">
        <ProjectDropdownMenu
          label={`Actions for ${project.name}`}
          status={project.status}
          onStatusChange={updateProjectStatus}
          setShowDeleteDialog={setShowDeleteDialog}
          setShowEditDialog={setShowEditDialog}
        />
      </div>

      <EditProjectDialog
        project={dialogProject}
        open={showEditDialog}
        setOpen={setShowEditDialog}
      />
      <DeleteProjectDialog
        project={dialogProject}
        open={showDeleteDialog}
        setOpen={setShowDeleteDialog}
      />
    </li>
  );
});
