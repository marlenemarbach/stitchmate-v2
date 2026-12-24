import { Minus, Plus } from "lucide-react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { SegmentedControl, SegmentedControlItem } from "./SegmentedControl";

/**
 * A segmented control between a few icon options, such as the count
 * direction. The highlight slides to the selected item with a clip-path
 * animation. Give each icon-only `SegmentedControlItem` an `aria-label`.
 */
const meta = preview.meta({
  component: SegmentedControl,
  args: {
    "aria-label": "Count direction",
    defaultValue: "up",
    className: "h-fit py-1",
    onValueChange: fn(),
  },
  parameters: { a11y: { test: "error" } },
  render: (args) => (
    <SegmentedControl {...args}>
      <SegmentedControlItem value="up" aria-label="Count up" className="size-7">
        <Plus />
      </SegmentedControlItem>
      <SegmentedControlItem
        value="down"
        aria-label="Count down"
        className="size-7"
      >
        <Minus />
      </SegmentedControlItem>
    </SegmentedControl>
  ),
});

export const Up = meta.story({
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const highlight = canvasElement.querySelector<HTMLElement>(
      "[data-slot=segmented-control-highlight]",
    );
    const clipBefore = highlight?.style.clipPath;
    await expect(clipBefore).toMatch(/^inset\(/);

    await userEvent.click(canvas.getByRole("radio", { name: "Count down" }));
    await expect(
      canvas.getByRole("radio", { name: "Count down" }),
    ).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalledWith("down");
    await expect(highlight?.style.clipPath).not.toBe(clipBefore);
  },
});

export const Down = meta.story({ args: { defaultValue: "down" } });

/** With `value` set, the parent owns the state and the highlight follows it. */
export const Controlled = meta.story({
  args: { defaultValue: undefined, value: "down" },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Count up" }));
    await expect(args.onValueChange).toHaveBeenCalledWith("up");
    await expect(
      canvas.getByRole("radio", { name: "Count down" }),
    ).toBeChecked();
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radio", { name: "Count up" }),
    ).toBeDisabled();
  },
});
