import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { Checkbox } from "./Checkbox";

const meta = preview.meta({
  component: Checkbox,
  args: { "aria-label": "Mark row as done", onChange: fn() },
});

export const Unchecked = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "Mark row as done" });
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
});

export const Checked = meta.story({ args: { defaultChecked: true } });

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox")).toBeDisabled();
  },
});

export const WithLabel = meta.story({
  args: { "aria-label": undefined, id: "remember-me" },
  render: (args) => (
    <label htmlFor="remember-me" className="flex items-center gap-2 text-sm">
      <Checkbox {...args} />
      Remember me
    </label>
  ),
});
