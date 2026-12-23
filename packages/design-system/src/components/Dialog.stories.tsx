import { expect, fn, screen } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "./Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./Dialog";

/**
 * A modal built on Radix Dialog. With `isDrawer`, it slides up from the
 * bottom on small screens and is a centered dialog from `sm` up.
 * `DialogClose` renders an icon only, so give it an `aria-label`.
 */
const meta = preview.meta({
  component: Dialog,
  args: { onOpenChange: fn() },
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger asChild>
        <Button variant="destructive">Delete project</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete project</DialogTitle>
          <DialogClose aria-label="Close" />
        </DialogHeader>
        <DialogDescription className="text-sm text-muted-foreground">
          This deletes “Autumn cardigan” and its counters. This can't be undone.
        </DialogDescription>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button variant="destructive">Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
});

export const Closed = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete project" }));
    const dialog = await screen.findByRole("dialog", { name: "Delete project" });
    await expect(dialog).toBeVisible();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);

    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
});

const openDocs = { docs: { story: { inline: false, height: "420px" } } };

export const Open = meta.story({
  args: { defaultOpen: true },
  parameters: openDocs,
  play: async () => {
    await expect(
      await screen.findByRole("dialog", { name: "Delete project" }),
    ).toBeVisible();
    await expect(
      screen.getByRole("heading", { name: "Delete project" }),
    ).toHaveStyle({ fontSize: "18px", fontWeight: "600" });
  },
});

export const Drawer = meta.story({
  args: { defaultOpen: true, isDrawer: true },
  parameters: openDocs,
  globals: { viewport: { value: "mobile1", isRotated: false } },
});
