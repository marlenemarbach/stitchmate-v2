import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { Input } from "./Input";

const meta = preview.meta({
  component: Input,
  args: {
    "aria-label": "Project name",
    placeholder: "e.g. Autumn cardigan",
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
});

export const Empty = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Project name" });
    await userEvent.type(input, "Sock yarn");
    await expect(input).toHaveValue("Sock yarn");
    await expect(args.onChange).toHaveBeenCalled();
    // UI text on a mouse or trackpad; touch screens get 16px
    await expect(input).toHaveStyle({ fontSize: "14px", fontWeight: "500" });
  },
});

export const Filled = meta.story({ args: { defaultValue: "Autumn cardigan" } });

export const Invalid = meta.story({
  args: { defaultValue: "", "aria-invalid": true },
});

export const Disabled = meta.story({
  args: { defaultValue: "Autumn cardigan", disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toBeDisabled();
  },
});
