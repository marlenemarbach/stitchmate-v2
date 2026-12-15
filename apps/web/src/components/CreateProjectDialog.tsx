"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@stitchmate/ui/Button";
import { Dialog, DialogContent, DialogTrigger } from "@stitchmate/ui/Dialog";
import { Plus } from "lucide-react";
import { type ProjectActionResponse } from "@/lib/projectTypes";
import { ProjectForm } from "./ProjectForm";

export function CreateProjectDialog() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  function handleSuccess(result: ProjectActionResponse) {
    setOpen(false);
    router.push(`/projects/${result.project?.id}`);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen} isDrawer>
      <DialogTrigger asChild>
        <Button size="small" className="w-8 sm:w-fit" aria-label="New project">
          <Plus className="stroke-3" />
          <span className="hidden sm:flex">New project</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <ProjectForm onSuccess={handleSuccess} setOpen={setOpen} />
      </DialogContent>
    </Dialog>
  );
}
