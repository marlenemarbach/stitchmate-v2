/*
 * Class names shared by DropdownMenu and ContextMenu, so the
 * menus look the same and cannot drift apart.
 */

export const menuContentClass =
  "z-50 min-w-48 rounded-xl border border-border bg-popup p-1";

const menuRowClass =
  "grid h-8 cursor-default items-center gap-3 rounded-lg px-2 text-sm font-medium hover:bg-foreground/5 focus-visible:bg-foreground/5 focus-visible:outline-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4";

/** Columns: icon, label, trailing slot. */
export const menuItemClass = `${menuRowClass} grid-cols-[1rem_1fr_1rem]`;

/** Columns: icon, label, check indicator. */
export const menuRadioItemClass = `${menuRowClass} grid-cols-[1rem_1fr_3rem]`;

export const menuLabelClass = "my-1 ml-2 text-xs text-muted-foreground";

export const menuSeparatorClass =
  "-mx-1 my-1 h-[1px] bg-border dark:bg-neutral-700/80";

export const menuIndicatorClass =
  "pointer-events-none justify-self-end text-transparent data-[state=checked]:text-muted-foreground";
