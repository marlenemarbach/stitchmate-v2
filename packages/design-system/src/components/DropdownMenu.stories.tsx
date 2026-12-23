import { useState } from "react";
import { Ellipsis, ListFilter, Pencil, Trash } from "lucide-react";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "./Button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioIndicator,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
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
            <span className="col-start-2">Edit…</span>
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
            Delete…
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

    await userEvent.click(screen.getByRole("menuitem", { name: "Edit…" }));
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
    await expect(
      screen.getByRole("menuitemradio", { name: /wip/i }),
    ).toHaveStyle({ fontSize: "14px", fontWeight: "500" });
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

const onFilterChange = fn();

/**
 * A filter menu: one row per filter shows its current value and opens a
 * submenu. Status takes several values, Last knit one.
 */
export const FilterSubmenus = meta.story({
  beforeEach: () => {
    onFilterChange.mockClear();
  },
  parameters: { docs: { story: { inline: false, height: "360px" } } },
  render: function Render(args) {
    const [selected, setSelected] = useState<ProjectStatus[]>(["wip"]);
    const [knit, setKnit] = useState("any");
    const knitLabels: Record<string, string> = {
      any: "Any time",
      "30d": "Past 30 days",
      older: "Over a year ago",
    };
    return (
      <DropdownMenu {...args}>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="icon" aria-label="Filter">
            <ListFilter />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="bottom" align="start" className="w-64">
          <DropdownMenuSub>
            <DropdownMenuSubTrigger
              value={selected.length ? selected.join(", ") : "Any"}
            >
              Status
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {statuses.map((s) => (
                <DropdownMenuCheckboxItem
                  key={s}
                  checked={selected.includes(s)}
                  onSelect={(e) => e.preventDefault()}
                  onCheckedChange={(checked) => {
                    const next = checked
                      ? [...selected, s]
                      : selected.filter((v) => v !== s);
                    setSelected(next);
                    onFilterChange(next);
                  }}
                >
                  <StatusBadge className="size-4" status={s} />
                  {s}
                  <DropdownMenuRadioIndicator />
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger value={knitLabels[knit]}>
              Last knit
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup value={knit} onValueChange={setKnit}>
                {Object.entries(knitLabels).map(([value, label]) => (
                  <DropdownMenuRadioItem
                    key={value}
                    value={value}
                    className="grid-cols-[1fr_1rem]"
                  >
                    {label}
                    <DropdownMenuRadioIndicator />
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    const status = await screen.findByRole("menuitem", { name: /status/i });
    await expect(status).toHaveTextContent("wip");

    // Keyboard: open the submenu, move to "completed", toggle it.
    status.focus();
    await userEvent.keyboard("{ArrowRight}");
    const completed = await screen.findByRole("menuitemcheckbox", {
      name: /completed/i,
    });
    await waitFor(() =>
      expect(
        screen.getByRole("menuitemcheckbox", { name: /planned/i }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");

    await expect(onFilterChange).toHaveBeenCalledWith(["wip", "completed"]);
    await expect(completed).toHaveAttribute("aria-checked", "true");
  },
});

/** The menu stays above positioned page content, such as a sticky list header. */
export const OverStickyContent = meta.story({
  // A modal menu sets `pointer-events: none` on the body, which hides the
  // header from `elementFromPoint`; without it the hit test shows what paints on top.
  args: { modal: false },
  parameters: { docs: { story: { inline: false, height: "240px" } } },
  render: (args) => (
    <div className="w-72">
      <DropdownMenu {...args}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Filter">
            <ListFilter />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="bottom" align="start" className="w-56">
          <DropdownMenuItem>Last updated</DropdownMenuItem>
          <DropdownMenuItem>Created</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="sticky top-0 z-10 flex justify-between bg-background px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground">
        In progress
        <span>9</span>
      </div>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    const item = await screen.findByRole("menuitem", { name: "Last updated" });
    await waitFor(() => {
      const { left, top, height } = item.getBoundingClientRect();
      const hit = document.elementFromPoint(left + 8, top + height / 2);
      return expect(item.contains(hit)).toBe(true);
    });
  },
});
