import { cn } from "../lib/utils";

export function Pagination({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      className={cn(
        "mx-auto mt-auto flex w-full justify-center py-3 sm:fixed sm:bottom-0 sm:border-t sm:border-border sm:bg-background",
        className,
      )}
      {...props}
    >
      <PaginationContent>{children}</PaginationContent>
    </nav>
  );
}

export function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      className={cn(
        "flex w-full items-center justify-center gap-4 px-3",
        className,
      )}
      {...props}
    />
  );
}

export function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li className="text-sm leading-none font-medium" {...props} />;
}
