"use client";

import { useTransition } from "react";
import { Button } from "@design-system/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@design-system/DropdownMenu";
import { LogOut, UserRound } from "lucide-react";
import { signOut } from "../actions/authActions";

export function OptionsMenu() {
  const [isPending, startTransition] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Options"
          className="data-[state=open]:bg-foreground/10"
        >
          <UserRound />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="bottom" align="end">
        <DropdownMenuItem
          disabled={isPending}
          onSelect={() =>
            startTransition(async () => {
              await signOut();
            })
          }
        >
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
