import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "../lib/utils";

export const buttonVariants = cva(
  "flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring items-center disabled:opacity-50 justify-center gap-2 whitespace-nowrap rounded-full transition-[color,background-color,box-shadow,--elevation-tint] disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 ease-out duration-150 [-webkit-tap-highlight-color:transparent]",
  {
    variants: {
      variant: {
        primary:
          "font-medium bg-accent text-accent-foreground elevation elevation-hover hover:bg-accent-hover [--elevation-hover-tint:transparent]",
        secondary:
          "font-medium bg-white/80 dark:bg-white/6 elevation-subtle elevation-hover [--elevation-hover-tint:color-mix(in_oklab,white_100%,transparent)] dark:[--elevation-hover-tint:color-mix(in_oklab,white_5%,transparent)]",
        // A variable, not a `dark:` class, so a caller's `hover:bg-transparent` wins
        ghost: "font-medium hover:bg-(--ghost-hover)",
        destructive:
          "font-medium bg-destructive text-destructive-foreground elevation elevation-hover hover:bg-destructive-hover [--elevation-hover-tint:transparent]",
      },
      size: {
        default:
          "h-9 px-4 py-2 text-sm has-[>svg:first-child]:ps-3.5 has-[>svg:last-child]:pe-3.5",
        small:
          "h-8 py-1 px-3 gap-1 text-sm has-[>svg:first-child]:ps-2.5 has-[>svg:last-child]:pe-2.5",
        large: "h-11 px-6 text-base",
        icon: "w-8 h-8 p-2",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export type ButtonProps = React.ComponentPropsWithoutRef<"button"> &
  VariantProps<typeof buttonVariants>;

export function Button({
  variant,
  size,
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
}
