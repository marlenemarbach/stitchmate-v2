import * as ContextMenuPrimitive from "@radix-ui/react-context-menu";
import { Check } from "lucide-react";
import {
  menuContentClass,
  menuIndicatorClass,
  menuItemClass,
  menuLabelClass,
  menuRadioItemClass,
  menuSeparatorClass,
} from "../lib/menuStyles";
import { cn } from "../lib/utils";

export function ContextMenu({
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Root>) {
  return (
    <ContextMenuPrimitive.Root {...props}>{children}</ContextMenuPrimitive.Root>
  );
}

export function ContextMenuContent({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Content>) {
  return (
    <ContextMenuPrimitive.Content
      className={cn(menuContentClass, className)}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.Content>
  );
}

export function ContextMenuTrigger({
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Trigger>) {
  return (
    <ContextMenuPrimitive.Trigger {...props}>
      {children}
    </ContextMenuPrimitive.Trigger>
  );
}

export function ContextMenuItem({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Item>) {
  return (
    <ContextMenuPrimitive.Item
      className={cn(menuItemClass, className)}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.Item>
  );
}

export function ContextMenuSeparator({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Separator>) {
  return (
    <ContextMenuPrimitive.Separator
      className={cn(menuSeparatorClass, className)}
      {...props}
    />
  );
}

export function ContextMenuGroup({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Group>) {
  return (
    <ContextMenuPrimitive.Group className={className} {...props}>
      {children}
    </ContextMenuPrimitive.Group>
  );
}

export function ContextMenuLabel({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Label>) {
  return (
    <ContextMenuPrimitive.Label
      className={cn(menuLabelClass, className)}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.Label>
  );
}

export function ContextMenuRadioGroup({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.RadioGroup>) {
  return (
    <ContextMenuPrimitive.RadioGroup className={className} {...props}>
      {children}
    </ContextMenuPrimitive.RadioGroup>
  );
}

export function ContextMenuRadioIndicator({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.ItemIndicator>) {
  return (
    <ContextMenuPrimitive.ItemIndicator
      className={cn(menuIndicatorClass, className)}
      {...props}
    >
      <Check className="size-4" />
    </ContextMenuPrimitive.ItemIndicator>
  );
}

export function ContextMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.RadioItem>) {
  return (
    <ContextMenuPrimitive.RadioItem
      className={cn(menuRadioItemClass, className)}
      {...props}
    >
      {children}
      <ContextMenuRadioIndicator forceMount />
    </ContextMenuPrimitive.RadioItem>
  );
}
