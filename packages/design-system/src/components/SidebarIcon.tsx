"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "../lib/utils";

// Wider than the sidebar's real share of the page (~23%): at 16px, the closed
// state would otherwise read as a stroke and the change would be hard to see.
const CLOSED_WIDTH = 4;
const OPEN_WIDTH = 7;

export function SidebarIcon({
  open,
  className,
  ...props
}: React.ComponentPropsWithoutRef<"svg"> & { open: boolean }) {
  const reduceMotion = useReducedMotion();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      data-state={open ? "open" : "closed"}
      className={cn("lucide", className)}
      {...props}
    >
      <rect x="2" y="4" width="20" height="16" rx="4" />
      {/* rx = frame's inner radius (3) minus the 2px gap, so corners stay concentric */}
      <motion.rect
        x="5"
        y="7"
        height="10"
        rx="1"
        fill="currentColor"
        stroke="none"
        initial={false}
        animate={{ width: open ? OPEN_WIDTH : CLOSED_WIDTH }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 0.3, ease: [0.32, 0.72, 0, 1] }
        }
      />
    </svg>
  );
}
