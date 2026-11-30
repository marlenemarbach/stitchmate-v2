import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { PaginationItem } from "@stitchmate/ui/Pagination";
import { cn } from "@stitchmate/ui/lib/utils";
import { LinkButton } from "./LinkButton";

type PaginationLinkProps = {
  disabled?: boolean;
} & React.ComponentPropsWithoutRef<typeof LinkButton>;

function PaginationLink({
  className,
  disabled,
  ...props
}: PaginationLinkProps) {
  return (
    <LinkButton
      variant="secondary"
      size="small"
      aria-disabled={disabled ? "true" : undefined}
      className={cn(
        "cursor-default px-1 py-0 aria-disabled:pointer-events-none aria-disabled:text-muted-foreground [&_svg:not([class*='size-'])]:size-5",
        className,
      )}
      {...props}
    />
  );
}

export function PaginationPrevious({
  className,
  ...props
}: PaginationLinkProps) {
  return (
    <PaginationItem>
      <PaginationLink
        aria-label="Go to previous page"
        className={cn("pr-3", className)}
        {...props}
      >
        <ChevronLeftIcon />
        Prev
      </PaginationLink>
    </PaginationItem>
  );
}

export function PaginationNext({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationItem>
      <PaginationLink
        aria-label="Go to next page"
        className={cn("pl-3", className)}
        {...props}
      >
        Next
        <ChevronRightIcon />
      </PaginationLink>
    </PaginationItem>
  );
}
