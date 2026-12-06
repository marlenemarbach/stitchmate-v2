import { createContext, use, useState } from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  menuContentClass,
  menuIndicatorClass,
  menuItemClass,
  menuLabelClass,
  menuRadioItemClass,
  menuSeparatorClass,
} from "../lib/menuStyles";
import { cn } from "../lib/utils";

const MenuContext = createContext<boolean | null | undefined>(null);

export function DropdownMenu({
  onOpenChange,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Root>) {
  const [show, setShow] = useState(props.defaultOpen ?? props.open);

  return (
    <DropdownMenuPrimitive.Root
      {...props}
      onOpenChange={(open) => {
        setShow(open);
        onOpenChange?.(open);
      }}
    >
      <MenuContext value={props.open ?? show}>{props.children}</MenuContext>
    </DropdownMenuPrimitive.Root>
  );
}

export function DropdownMenuTrigger({
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger {...props}>
      {children}
    </DropdownMenuPrimitive.Trigger>
  );
}

export function DropdownMenuContent({
  className,
  children,
  side = "left",
  sideOffset = 4,
  align = "start",
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>) {
  const open = use(MenuContext);

  return (
    <AnimatePresence>
      {open && (
        <DropdownMenuPrimitive.Portal forceMount>
          <DropdownMenuPrimitive.Content
            side={side}
            align={align}
            sideOffset={sideOffset}
            {...props}
            asChild
          >
            <motion.div
              style={{
                transformOrigin: `top ${side === "left" ? "right" : "left"}`,
              }}
              className={cn(menuContentClass, className)}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{
                type: "spring",
                duration: 0.25,
                bounce: 0.3,
              }}
            >
              {children}
            </motion.div>
          </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
      )}
    </AnimatePresence>
  );
}

export function DropdownMenuItem({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>) {
  return (
    <DropdownMenuPrimitive.Item
      className={cn(menuItemClass, className)}
      {...props}
    >
      {children}
    </DropdownMenuPrimitive.Item>
  );
}

export function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      className={cn(menuSeparatorClass, className)}
      {...props}
    />
  );
}

export function DropdownMenuGroup({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Group>) {
  return (
    <DropdownMenuPrimitive.Group className={className} {...props}>
      {children}
    </DropdownMenuPrimitive.Group>
  );
}

export function DropdownMenuLabel({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>) {
  return (
    <DropdownMenuPrimitive.Label
      className={cn(menuLabelClass, className)}
      {...props}
    >
      {children}
    </DropdownMenuPrimitive.Label>
  );
}

export function DropdownMenuRadioGroup({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioGroup>) {
  return (
    <DropdownMenuPrimitive.RadioGroup className={className} {...props}>
      {children}
    </DropdownMenuPrimitive.RadioGroup>
  );
}

export function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem
      className={cn(menuRadioItemClass, className)}
      {...props}
    >
      {children}
    </DropdownMenuPrimitive.RadioItem>
  );
}

export function DropdownMenuRadioIndicator({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.ItemIndicator>) {
  return (
    <DropdownMenuPrimitive.ItemIndicator
      className={cn(menuIndicatorClass, className)}
      {...props}
    >
      <Check className="size-4" />
    </DropdownMenuPrimitive.ItemIndicator>
  );
}
