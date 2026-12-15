import { useState } from "react";
import { Pencil, Trash } from "lucide-react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./ContextMenu";
import { type ProjectStatus, StatusBadge } from "./StatusBadge";

const statuses: ProjectStatus[] = ["planned", "wip", "completed", "frogged"];

const onEdit = fn();

/**
 * A Radix context menu that opens on right-click or long-press of its
 * trigger. `ContextMenuRadioItem` adds its check indicator itself.
 */
const meta = preview.meta({
  component: ContextMenu,
  args: { onOpenChange: fn() },
  parameters: {
    a11y: {
      // Radix menus are modal: they set aria-hidden on the page outside the
      // menu but also trap focus inside it, so the hidden trigger cannot be
      // focused while the menu is open. axe cannot see the focus trap.
      config: { rules: [{ id: "aria-hidden-focus", enabled: false }] },
    },
    docs: { story: { inline: false, height: "360px" } },
  },
  beforeEach: () => {
    onEdit.mockClear();
  },
  render: function Render(args) {
    const [status, setStatus] = useState<ProjectStatus>("wip");
    return (
      <ContextMenu {...args}>
        <ContextMenuTrigger className="flex h-24 w-72 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
          Right-click “Autumn cardigan”
        </ContextMenuTrigger>
        <ContextMenuContent className="w-48">
          <ContextMenuItem onSelect={onEdit}>
            <Pencil />
            Edit...
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuRadioGroup
            value={status}
            onValueChange={(value) => setStatus(value as ProjectStatus)}
          >
            <ContextMenuLabel>Status</ContextMenuLabel>
            {statuses.map((s) => (
              <ContextMenuRadioItem key={s} value={s}>
                <StatusBadge className="size-4" status={s} />
                {s}
              </ContextMenuRadioItem>
            ))}
          </ContextMenuRadioGroup>
          <ContextMenuSeparator />
          <ContextMenuItem>
            <Trash />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    );
  },
});

export const Closed = meta.story({
  play: async ({ canvas, args }) => {
    await expect(canvas.queryByRole("menu")).not.toBeInTheDocument();
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
});

export const Open = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.pointer({
      keys: "[MouseRight]",
      target: canvas.getByText("Right-click “Autumn cardigan”"),
    });
    await expect(await canvas.findByRole("menu")).toBeVisible();
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
    await expect(
      canvas.getByRole("menuitemradio", { name: /wip/i }),
    ).toHaveAttribute("aria-checked", "true");
  },
});

export const SelectItem = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: "[MouseRight]",
      target: canvas.getByText("Right-click “Autumn cardigan”"),
    });
    await userEvent.click(
      await canvas.findByRole("menuitem", { name: "Edit..." }),
    );
    await expect(onEdit).toHaveBeenCalledOnce();
    await expect(canvas.queryByRole("menu")).not.toBeInTheDocument();
  },
});
