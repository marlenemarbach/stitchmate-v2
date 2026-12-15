// packages/design-system/src/components/Button.stories.tsx
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "./Button";

const meta = {
  title: "Button",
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
      options: ["primary", "secondary", "accent", "ghost", "destructive"],
      table: {
        type: {
          summary: '"primary" | "secondary" | "accent" | "ghost" | "destructive"',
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
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button"));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Destructive: Story = {
  args: { variant: "destructive", children: "Delete project" },
};
export const WithIcon: Story = {
  args: {
    variant: "secondary",
    children: (
      <>
        <Plus /> New project
      </>
    ),
  },
};
/**
 * An icon-only button has no visible text, so it needs an accessible name for
 * screen readers. Pass `aria-label` (or `aria-labelledby`) describing the action,
 * e.g. `aria-label="Add counter"`.
 */
export const IconOnly: Story = {
  args: {
    variant: "ghost",
    size: "icon",
    "aria-label": "Add counter",
    children: <Plus />,
  },
};
export const Disabled: Story = { args: { disabled: true } };

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
};

/** Hover uses the `elevation-hover` utility: a tint layer that fades in over 150ms. */
export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: (args) => (
    <div className="flex gap-3">
      <Button {...args} />
      <Button {...args} variant="secondary" />
      <Button {...args} variant="destructive">
        Delete project
      </Button>
    </div>
  ),
};
