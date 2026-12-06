import { useState } from "react";
import { Ellipsis, Pencil, Trash } from "lucide-react";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "./Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioIndicator,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./DropdownMenu";
import { type ProjectStatus, StatusBadge } from "./StatusBadge";

const statuses: ProjectStatus[] = ["planned", "wip", "completed", "frogged"];

const onEdit = fn();
const onDelete = fn();

/**
 * An animated Radix dropdown menu, as used for the project actions. Opens to
 * the `left` by default.
 */
const meta = preview.meta({
  component: DropdownMenu,
  parameters: {
    a11y: {
      // Radix menus are modal: they set aria-hidden on the page outside the
      // menu but also trap focus inside it, so the hidden trigger cannot be
      // focused while the menu is open. axe cannot see the focus trap.
      config: { rules: [{ id: "aria-hidden-focus", enabled: false }] },
    },
    docs: { story: { inline: false, height: "320px" } },
  },
  beforeEach: () => {
    onEdit.mockClear();
    onDelete.mockClear();
  },
  render: function Render(args) {
    const [status, setStatus] = useState<ProjectStatus>("wip");
    return (
      <DropdownMenu {...args}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Project actions">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent loop side="bottom" align="end">
          <DropdownMenuItem onSelect={onEdit}>
            <Pencil />
            <span className="col-start-2">Edit...</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup
            value={status}
            onValueChange={(value) => setStatus(value as ProjectStatus)}
          >
            <DropdownMenuLabel>Status</DropdownMenuLabel>
            {statuses.map((s) => (
              <DropdownMenuRadioItem key={s} value={s}>
                <StatusBadge className="size-4" status={s} />
                {s}
                <DropdownMenuRadioIndicator />
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={onDelete}>
            <Trash />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  },
});

export const Closed = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Project actions" }),
    );
    await waitFor(() => expect(screen.getByRole("menu")).toBeVisible());

    await userEvent.click(screen.getByRole("menuitem", { name: "Edit..." }));
    await expect(onEdit).toHaveBeenCalledOnce();
  },
});

export const Open = meta.story({
  args: { defaultOpen: true },
  play: async () => {
    // The menu fades in from opacity 0
    await waitFor(() => expect(screen.getByRole("menu")).toBeVisible());
    await expect(
      screen.getByRole("menuitemradio", { name: /wip/i }),
    ).toHaveAttribute("aria-checked", "true");
  },
});

export const ChangeStatus = meta.story({
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Project actions" });
    await userEvent.click(trigger);
    await userEvent.click(
      await screen.findByRole("menuitemradio", { name: /completed/i }),
    );

    await userEvent.click(trigger);
    await expect(
      await screen.findByRole("menuitemradio", { name: /completed/i }),
    ).toHaveAttribute("aria-checked", "true");
    await expect(onDelete).not.toHaveBeenCalled();
  },
});
