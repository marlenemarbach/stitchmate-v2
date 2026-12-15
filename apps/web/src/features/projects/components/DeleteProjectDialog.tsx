"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ExclamationTriangleIcon } from "@heroicons/react/16/solid";
import { Button } from "@design-system/Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@design-system/Dialog";
import { toast } from "sonner";
import { deleteProject } from "../actions/projectActions";
import { type Project } from "../types/project";

type DeleteProjectProps = {
  project: Project;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

export function DeleteProjectDialog({
  project,
  open,
  setOpen,
}: DeleteProjectProps) {
  const router = useRouter();
  const isOpenProject = usePathname() === `/projects/${project.id}`;
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    // One transition, so the deleted project's page doesn't flash "not found"
    // before the navigation.
    startTransition(async () => {
      try {
        const result = await deleteProject(project.id);
        if (!result.success) {
          toast.error(`An error occured deleting ${project.name}`);
          return;
        }
        setOpen(false);
        if (isOpenProject) router.replace("/projects");
      } catch (e) {
        console.error("Delete project error:", e);
        toast.error(`An error occured deleting ${project.name}`);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen} modal>
      <DialogContent onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle className="sr-only">Delete Project</DialogTitle>
          <DialogClose className="ml-auto" />
        </DialogHeader>
        <DialogDescription className="mt-3 text-lg sm:text-base">
          <ExclamationTriangleIcon className="mr-2 inline size-5 -translate-y-0.5" />
          {`Are you sure you want to delete `}
          <span className="whitespace-nowrap">{`${project.name}?`}</span>
        </DialogDescription>
        <DialogFooter>
          <Button
            className="col-span-3 col-start-6 w-[4.75rem] place-self-end"
            variant="secondary"
            onClick={() => setOpen(false)}
          >
            cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            className="w-[4.75rem] place-self-end"
            onClick={handleDelete}
            disabled={pending}
          >
            delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
