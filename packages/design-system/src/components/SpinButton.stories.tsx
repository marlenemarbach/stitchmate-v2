import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import {
  SpinButton,
  SpinButtonDecrement,
  SpinButtonError,
  SpinButtonField,
  SpinButtonGroup,
  SpinButtonIncrement,
  SpinButtonLabel,
} from "./SpinButton";

/**
 * A numeric input with − and + buttons. Typing edits the value directly;
 * the buttons and the arrow keys animate it with `SlidingNumber`.
 * `SpinButtonError` shows when the value is outside `min`–`max`.
 */
const meta = preview.meta({
  component: SpinButton,
  args: {
    id: "rowCount",
    min: 1,
    max: 99,
    defaultValue: 12,
    onValueChange: fn(),
  },
  render: (args) => (
    <SpinButton {...args}>
      <div className="grid gap-2">
        <SpinButtonLabel>Row count</SpinButtonLabel>
        <SpinButtonGroup>
          <SpinButtonDecrement aria-label="Decrement row count" />
          <SpinButtonField />
          <SpinButtonIncrement aria-label="Increment row count" />
        </SpinButtonGroup>
        <SpinButtonError />
      </div>
    </SpinButton>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const field = canvas.getByRole("spinbutton", { name: "Row count" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Increment row count" }),
    );
    await expect(field).toHaveValue("13");
    await expect(field).toHaveStyle({ fontVariantNumeric: "tabular-nums" });
    await expect(args.onValueChange).toHaveBeenCalledWith("13");

    await userEvent.click(
      canvas.getByRole("button", { name: "Decrement row count" }),
    );
    await expect(field).toHaveValue("12");
  },
});

export const KeyboardInput = meta.story({
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("spinbutton", { name: "Row count" });
    await userEvent.click(field);
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(field).toHaveValue("14");

    await userEvent.clear(field);
    await userEvent.type(field, "4a2");
    // Non-numeric characters are filtered out
    await expect(field).toHaveValue("42");
  },
});

export const AtMinimum = meta.story({
  args: { defaultValue: 1 },
  play: async ({ canvas, userEvent, args }) => {
    const decrement = canvas.getByRole("button", { name: "Decrement row count" });
    await expect(decrement).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(decrement);
    await expect(canvas.getByRole("spinbutton")).toHaveValue("1");
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
});

export const AtMaximum = meta.story({
  args: { defaultValue: 99 },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Increment row count" }),
    ).toHaveAttribute("aria-disabled", "true");
  },
});

export const OutOfRange = meta.story({
  args: { defaultValue: 120 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("spinbutton")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(canvas.getByText("Must be between 1 and 99")).toBeVisible();
  },
});
