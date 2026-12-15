import Link from "next/link";
import { HeaderSearch } from "@/components/header/HeaderSearch";
import { OptionsMenu } from "@/components/header/OptionsMenu";
import { SidebarToggle } from "@/components/header/SidebarToggle";
import { Logo } from "@/shared/ui/Logo";
import { cn } from "@/shared/utils";
import { CreateProjectDialog } from "./CreateProjectDialog";
import { SignUpButton } from "./SignUpButton";

export function Header({
  isGuest,
  className,
}: {
  className?: string;
  isGuest: boolean;
}) {
  return (
    <header
      className={cn(
        "flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-4 lg:pl-2.5",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <SidebarToggle />
        <Link href="/projects" className="cursor-default">
          <Logo className="h-[1.125rem]" />
        </Link>
      </div>
      <HeaderSearch />
      <div className="flex items-center gap-2">
        <CreateProjectDialog />
        {isGuest ? <SignUpButton /> : <OptionsMenu />}
      </div>
    </header>
  );
}
