import { ArrowRight, Loader, Plus } from "lucide-react";
import type { StoryContext } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button, type ButtonProps } from "./Button";

const meta = preview.meta({
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          'Accepts all native `<button>` props (`type`, `disabled`, `onClick`, `aria-*`, …) in addition to `variant` and `size`. `type` defaults to `"button"`.',
      },
    },
  },
  args: { children: "Save", onClick: fn() },
  argTypes: {
    children: {
      control: "text",
      table: { type: { summary: "ReactNode" } },
    },
    onClick: {
      table: {
        type: {
          summary: "MouseEventHandler<HTMLButtonElement>",
          detail: "(event: React.MouseEvent<HTMLButtonElement>) => void",
        },
      },
    },
    // Explicit types: cva's VariantProps adds `null | undefined` to the unions
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost", "destructive"],
      table: {
        type: {
          summary: '"primary" | "secondary" | "ghost" | "destructive"',
        },
        defaultValue: { summary: '"primary"' },
      },
    },
    size: {
      control: "select",
      options: ["default", "small", "large", "icon"],
      table: {
        type: { summary: '"default" | "small" | "large" | "icon"' },
        defaultValue: { summary: '"default"' },
      },
    },
    type: {
      control: "inline-radio",
      options: ["button", "submit", "reset"],
      description:
        'Native button type. Defaults to `"button"` (the HTML default is `"submit"`), so set `"submit"` to submit a form.',
      table: {
        type: { summary: '"button" | "submit" | "reset"' },
        defaultValue: { summary: '"button"' },
      },
    },
  },
});

/** Default, hover, keyboard focus and disabled side by side. */
const states = {
  parameters: {
    pseudo: { hover: "[data-hover]", focusVisible: "[data-focus]" },
  },
  render: (args: ButtonProps) => (
    <div className="flex gap-4">
      <Button {...args}>Default</Button>
      <Button {...args} data-hover="">
        Hover
      </Button>
      <Button {...args} data-focus="">
        Focus
      </Button>
      <Button {...args} disabled>
        Disabled
      </Button>
    </div>
  ),
};

/** Reached with Tab, not `focus()`, so that `:focus-visible` applies. */
async function tabToFocusRing({
  canvas,
  userEvent,
}: Pick<StoryContext, "canvas" | "userEvent">) {
  const button = canvas.getByRole("button");
  await userEvent.tab();
  await expect(button).toHaveFocus();
  const style = getComputedStyle(button);
  await expect(style.outlineStyle).toBe("solid");
  await expect(style.outlineWidth).toBe("2px");
  await expect(style.outlineOffset).toBe("2px");
  // Resolves the token to the same format as the computed outline colour
  const probe = button.appendChild(document.createElement("span"));
  probe.style.color = "var(--ring)";
  await expect(style.outlineColor).toBe(getComputedStyle(probe).color);
  probe.remove();
}

export const Primary = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onClick).toHaveBeenCalled();
  },
});
export const Secondary = meta.story({ args: { variant: "secondary" } });
export const Ghost = meta.story({ args: { variant: "ghost" } });
export const Destructive = meta.story({
  args: { variant: "destructive", children: "Delete project" },
});

export const PrimaryStates = meta.story({
  ...states,
  args: { variant: "primary" },
});
export const SecondaryStates = meta.story({
  ...states,
  args: { variant: "secondary" },
});
export const GhostStates = meta.story({
  ...states,
  args: { variant: "ghost" },
});
export const DestructiveStates = meta.story({
  ...states,
  args: { variant: "destructive" },
});

export const PrimaryFocus = meta.story({
  args: { variant: "primary" },
  play: tabToFocusRing,
});
export const SecondaryFocus = meta.story({
  args: { variant: "secondary" },
  play: tabToFocusRing,
});
export const GhostFocus = meta.story({
  args: { variant: "ghost" },
  play: tabToFocusRing,
});
export const DestructiveFocus = meta.story({
  args: { variant: "destructive", children: "Delete project" },
  play: tabToFocusRing,
});

export const Small = meta.story({ args: { size: "small" } });
export const Large = meta.story({ args: { size: "large" } });
/**
 * An icon-only button has no visible text, so it needs an accessible name for
 * screen readers. Pass `aria-label` (or `aria-labelledby`) describing the action,
 * e.g. `aria-label="Add counter"`.
 */
export const IconOnly = meta.story({
  args: {
    variant: "ghost",
    size: "icon",
    "aria-label": "Add counter",
    children: <Plus />,
  },
});
export const WithIcon = meta.story({
  args: {
    variant: "secondary",
    children: (
      <>
        <Plus /> New project
      </>
    ),
  },
});
export const TrailingIcon = meta.story({
  args: {
    variant: "secondary",
    children: (
      <>
        Continue <ArrowRight />
      </>
    ),
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole("button", { name: "Save" })).toBeDisabled();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});
/** The caller disables the button and swaps the label for a spinner. */
export const Pending = meta.story({
  args: {
    disabled: true,
    "aria-label": "Saving",
    children: <Loader className="animate-spin" />,
  },
});
