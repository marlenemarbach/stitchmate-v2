import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { Switch } from "./Switch";

const meta = preview.meta({
  component: Switch,
  args: { "aria-label": "Subcounter", onSwitchChange: fn() },
});

export const Off = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const toggle = canvas.getByRole("switch", { name: "Subcounter" });
    await expect(toggle).not.toBeChecked();
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(args.onSwitchChange).toHaveBeenCalledWith(true);
  },
});

export const On = meta.story({
  args: { defaultActive: true },
  play: async ({ canvas, userEvent, args }) => {
    const toggle = canvas.getByRole("switch", { name: "Subcounter" });
    await userEvent.click(toggle);
    await expect(toggle).not.toBeChecked();
    await expect(args.onSwitchChange).toHaveBeenCalledWith(false);
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole("switch")).toBeDisabled();
    await expect(args.onSwitchChange).not.toHaveBeenCalled();
  },
});

export const Focus = meta.story({
  parameters: { pseudo: { focusVisible: true } },
});
