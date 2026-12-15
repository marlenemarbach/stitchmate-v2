import { useState } from "react";
import { expect, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { SidebarIcon } from "./SidebarIcon";

const meta = preview.meta({
  component: SidebarIcon,
  args: { open: false },
});

export const Closed = meta.story();

export const Open = meta.story({ args: { open: true } });

function ToggleButton() {
  const [open, setOpen] = useState(false);
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={open ? "Hide project list" : "Show project list"}
      aria-expanded={open}
      onClick={() => setOpen(!open)}
    >
      <SidebarIcon open={open} />
    </Button>
  );
}

export const InToggleButton = meta.story({
  render: () => <ToggleButton />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const fillWidth = () =>
      canvasElement.querySelectorAll<SVGRectElement>("rect")[1].getBBox().width;

    await userEvent.click(
      canvas.getByRole("button", { name: "Show project list" }),
    );
    await expect(
      canvas.getByRole("button", { name: "Hide project list" }),
    ).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(fillWidth()).toBe(7));

    await userEvent.click(
      canvas.getByRole("button", { name: "Hide project list" }),
    );
    await waitFor(() => expect(fillWidth()).toBe(4));
  },
});
