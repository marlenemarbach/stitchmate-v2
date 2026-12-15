"use client";

import { useState } from "react";
import {
  PopoverMenu,
  PopoverMenuContent,
  PopoverMenuItem,
  PopoverMenuTrigger,
} from "@design-system/PopoverMenu";
import { Switch } from "@design-system/Switch";
import { ChevronRight, ChevronsUpDown } from "lucide-react";
import { toast } from "sonner";
import { type ProjectWithSubCounter } from "@/features/projects/types/project";
import { updateSubCounter } from "@/features/projects/actions/projectActions";
import { useCount } from "../contexts/CountContext";
import { CountDialog } from "./CountDialog";
import { CountDirectionToggle } from "./CountDirectionToggle";
import { SubCounterDialog } from "./SubCounterDialog";

export function CounterMenu({ project }: { project: ProjectWithSubCounter }) {
  const { count } = useCount();
  const [showMenu, setShowMenu] = useState(false);
  const [showSubCounterDialog, setShowSubCounterDialog] = useState(false);
  const [showCountDialog, setShowCountDialog] = useState(false);

  async function toggleSubcounter(active: boolean) {
    try {
      const success = await updateSubCounter(project.id, { active });
      if (!success) toast.error("An error occured updating your subcounter");
    } catch (error) {
      console.error("Update subcounter error:", error);
      toast.error("An error occured updating your subcounter");
    }
  }

  return (
    <>
      <PopoverMenu open={showMenu} onOpenChange={setShowMenu}>
        <PopoverMenuTrigger
          aria-label="expand menu"
          className="fixed bottom-18 left-1/2 flex size-12 items-center justify-center border-gradient focus-visible:outline-none"
        >
          <ChevronsUpDown />
        </PopoverMenuTrigger>
        <PopoverMenuContent
          side="top"
          sideOffset={-48}
          className="w-xs max-w-[calc(100vw-1rem)]"
        >
          <PopoverMenuItem
            className="pr-1 font-medium"
            onSelect={(e) => e.preventDefault()}
          >
            Countdirection
            <CountDirectionToggle
              onDirectionChange={() => {
                setTimeout(() => setShowMenu(false), 400);
              }}
            />
          </PopoverMenuItem>
          <PopoverMenuItem asChild className="pr-1 font-medium">
            <button
              onClick={() => {
                setShowMenu(false);
                setShowCountDialog(true);
              }}
              className="flex w-full items-center justify-between"
            >
              Count
              <span className="flex items-center gap-2">
                <span className="text-foreground/80">{count}</span>
                <ChevronRight className="text-foreground/80" />
              </span>
            </button>
          </PopoverMenuItem>
          <PopoverMenuItem
            className="relative pr-1 font-medium"
            onSelect={(e) => e.preventDefault()}
            asChild
          >
            <button
              className="flex w-full items-start justify-between"
              onClick={() => {
                setShowMenu(false);
                setShowSubCounterDialog(true);
              }}
            >
              Subcounter
              <ChevronRight className="text-foreground/80" />
            </button>
            <span className="absolute top-0 right-7 flex items-center">
              <Switch
                defaultActive={project.subCounter.active}
                onSwitchChange={(active) => {
                  toggleSubcounter(active);
                  setTimeout(() => setShowMenu(false), 400);
                }}
              />
            </span>
          </PopoverMenuItem>
        </PopoverMenuContent>
      </PopoverMenu>
      <SubCounterDialog
        project={project}
        open={showSubCounterDialog}
        setOpen={setShowSubCounterDialog}
      />
      <CountDialog open={showCountDialog} setOpen={setShowCountDialog} />
    </>
  );
}
