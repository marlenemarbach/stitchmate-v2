import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { RadioGroup, RadioItem } from "./RadioGroup";
import { type ProjectStatus, StatusBadge } from "./StatusBadge";

const statuses: ProjectStatus[] = ["planned", "wip", "completed", "frogged"];

/**
 * A Radix radio group with pill-shaped `RadioItem`s, such as the project
 * status picker.
 */
const meta = preview.meta({
  component: RadioGroup,
  args: {
    "aria-label": "Status",
    defaultValue: "wip",
    className: "flex items-center gap-2",
    onValueChange: fn(),
  },
  render: (args) => (
    <RadioGroup {...args}>
      {statuses.map((status) => (
        <RadioItem
          key={status}
          value={status}
          className="pl-2"
          disabled={args.disabled}
        >
          <StatusBadge status={status} />
          {status}
        </RadioItem>
      ))}
    </RadioGroup>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole("radio", { name: /wip/i })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: /completed/i }));
    await expect(canvas.getByRole("radio", { name: /completed/i })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalledWith("completed");
  },
});

export const Vertical = meta.story({ args: { className: undefined } });

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: /planned/i })).toBeDisabled();
  },
});
