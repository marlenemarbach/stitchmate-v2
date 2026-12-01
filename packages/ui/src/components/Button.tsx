import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "../lib/utils";

export const buttonVariants = cva(
  "flex focus-visible:inset-ring-[1.5px] focus-visible:ring-ring items-center disabled:opacity-50 justify-center gap-2 whitespace-nowrap rounded-full transition-[color,background-color,box-shadow,translate] active:translate-y-px disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none  ease-[ease] duration-150 ",
  {
    variants: {
      variant: {
        primary:
          "font-medium bg-accent/90 hover:bg-accent text-accent-foreground bg-linear-to-b from-white/3 to-black/10 inset-shadow-2xs inset-shadow-white/25 shadow-sm shadow-black/25 active:shadow-2xs",
        secondary:
          "font-medium border border-border bg-foreground/5 hover:bg-foreground/8 bg-linear-to-b from-white/8 to-black/5 inset-shadow-2xs inset-shadow-white/15 shadow-sm shadow-black/15 active:shadow-2xs",
        accent:
          "font-medium bg-accent/90 hover:bg-accent text-accent-foreground bg-linear-to-b from-white/3 to-black/10 inset-shadow-2xs inset-shadow-white/25 shadow-sm shadow-black/25 active:shadow-2xs",
        ghost: "hover:bg-foreground/5 rounded-full",
        destructive:
          "text-destructive font-medium border border-border bg-destructive/10 hover:bg-destructive/15 bg-linear-to-b from-white/8 to-black/5 inset-shadow-2xs inset-shadow-white/15 shadow-sm shadow-black/15 active:shadow-2xs",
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
