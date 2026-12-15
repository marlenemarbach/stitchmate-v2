import Link from "next/link";
import { OptionsMenu } from "@/features/auth/components/OptionsMenu";
import { SignUpButton } from "@/features/auth/components/SignUpButton";
import { HeaderSearch } from "@/features/project-list/components/HeaderSearch";
import { SidebarToggle } from "@/features/project-list/components/SidebarToggle";
import { CreateProjectDialog } from "@/features/projects/components/CreateProjectDialog";
import { Logo } from "@/shared/ui/Logo";
import { cn } from "@/shared/utils";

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
