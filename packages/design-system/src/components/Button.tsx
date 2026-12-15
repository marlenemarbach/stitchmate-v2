import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "../lib/utils";

export const buttonVariants = cva(
  "flex focus-visible:inset-ring-[1.5px] focus-visible:ring-ring items-center disabled:opacity-50 justify-center gap-2 whitespace-nowrap rounded-full transition-[color,background-color,box-shadow,translate,--elevation-tint] active:translate-y-px disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none  ease-[ease] duration-150 ",
  {
    variants: {
      variant: {
        primary:
          "font-medium bg-accent/90 text-accent-foreground elevation elevation-hover",
        secondary:
          "font-medium bg-foreground/5 elevation-subtle elevation-hover",
        accent:
          "font-medium bg-accent/90 text-accent-foreground elevation elevation-hover",
        ghost: "hover:bg-foreground/5 rounded-full",
        destructive:
          "text-destructive font-medium bg-destructive/10 elevation-subtle elevation-hover",
      },
      size: {
        default: "h-9 px-4 py-2 text-sm",
        small: "h-8 py-1 px-3 gap-1 text-sm",
        large: "h-11 text-base",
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
