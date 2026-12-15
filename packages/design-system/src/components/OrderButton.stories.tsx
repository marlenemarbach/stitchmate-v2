import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { OrderButton } from "./OrderButton";

/**
 * A sort toggle for a list column. Without `order`, the arrow for
 * `defaultOrder` only shows on hover or focus. Clicking asks for the opposite
 * order through `onOrderChange`; the parent owns the state.
 */
const meta = preview.meta({
  component: OrderButton,
  args: { children: "Updated", onOrderChange: fn() },
  argTypes: {
    order: { control: "inline-radio", options: [undefined, "asc", "desc"] },
    defaultOrder: { control: "inline-radio", options: ["asc", "desc"] },
  },
});

export const Unsorted = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Updated" }));
    await expect(args.onOrderChange).toHaveBeenCalledWith("desc");
  },
});

export const UnsortedHover = meta.story({
  args: { defaultOrder: "asc" },
  parameters: { pseudo: { hover: true } },
});

export const Ascending = meta.story({
  args: { order: "asc" },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Updated" }));
    await expect(args.onOrderChange).toHaveBeenCalledWith("desc");
  },
});

export const Descending = meta.story({
  args: { order: "desc" },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Updated" }));
    await expect(args.onOrderChange).toHaveBeenCalledWith("asc");
  },
});
