import Link from "next/link";
import { buttonVariants } from "@design-system/Button";
import { cn } from "@design-system/lib/utils";
import { type VariantProps } from "class-variance-authority";

export function LinkButton({
  variant,
  size,
  children,
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof Link> &
  VariantProps<typeof buttonVariants>) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </Link>
  );
}
