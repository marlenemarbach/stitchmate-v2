import { useState } from "react";
import { ChevronRight, ChevronsUpDown } from "lucide-react";
import { expect, fn, screen } from "storybook/test";
import preview from "../../.storybook/preview";
import {
  PopoverMenu,
  PopoverMenuContent,
  PopoverMenuItem,
  PopoverMenuTrigger,
} from "./PopoverMenu";
import { Switch } from "./Switch";

const onCount = fn();

/**
 * The counter menu: a round trigger that grows into a panel. `open` is
 * required, so the parent owns the state and passes `onOpenChange`.
 */
const meta = preview.meta({
  component: PopoverMenu,
  args: { open: false, onOpenChange: fn() },
  parameters: {
    a11y: {
      // Radix menus are modal: they set aria-hidden on the page outside the
      // menu but also trap focus inside it, so the hidden trigger cannot be
      // focused while the menu is open. axe cannot see the focus trap.
      config: { rules: [{ id: "aria-hidden-focus", enabled: false }] },
    },
    docs: { story: { inline: false, height: "300px" } },
  },
  beforeEach: () => {
    onCount.mockClear();
  },
  render: function Render({ open: initialOpen, onOpenChange, ...args }) {
    const [open, setOpen] = useState(initialOpen);
    return (
      <PopoverMenu
        {...args}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange?.(next);
        }}
      >
        <PopoverMenuTrigger
          aria-label="expand menu"
          className="flex size-12 translate-x-0 items-center justify-center border border-border bg-popup"
        >
          <ChevronsUpDown />
        </PopoverMenuTrigger>
        <PopoverMenuContent side="top" sideOffset={-48} className="w-xs">
          <PopoverMenuItem className="pr-1" onSelect={onCount}>
            Count
            <span className="flex items-center gap-2 text-foreground/80">
              24
              <ChevronRight />
            </span>
          </PopoverMenuItem>
          <PopoverMenuItem
            className="pr-1"
            onSelect={(e) => e.preventDefault()}
          >
            Subcounter
            <Switch aria-label="Subcounter" />
          </PopoverMenuItem>
        </PopoverMenuContent>
      </PopoverMenu>
    );
  },
});

export const Closed = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole("button", { name: "expand menu" });
    await userEvent.click(trigger);
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
    await expect(await screen.findByRole("menu")).toBeVisible();
    // The trigger is disabled while the menu covers it
    await expect(trigger).toBeDisabled();

    await userEvent.click(
      await screen.findByRole("menuitem", { name: /Count/ }),
    );
    await expect(onCount).toHaveBeenCalledOnce();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
});

export const Open = meta.story({
  args: { open: true },
  play: async () => {
    await expect(await screen.findByRole("menu")).toBeVisible();
    await expect(
      screen.getByRole("menuitem", { name: /Count/ }),
    ).toHaveStyle({ fontSize: "14px", fontWeight: "500" });
    await expect(
      await screen.findByRole("switch", { name: "Subcounter" }),
    ).toBeInTheDocument();
  },
});
