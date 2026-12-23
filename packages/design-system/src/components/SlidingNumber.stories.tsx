import { useState } from "react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { SlidingNumber } from "./SlidingNumber";

/**
 * Shows `value` and slides its neighbours in from the side of `direction`
 * (`1` counts up, `-1` counts down) when it changes. It needs a fixed height:
 * the rows are 42px apart.
 */
const meta = preview.meta({
  component: SlidingNumber,
  args: { value: 12, direction: 1, className: "h-11 w-12" },
  argTypes: {
    direction: { control: "inline-radio", options: [1, -1] },
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("12")).toHaveStyle({
      fontVariantNumeric: "tabular-nums",
    });
  },
});

export const CountingDown = meta.story({ args: { direction: -1 } });

export const Animated = meta.story({
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    const [direction, setDirection] = useState<1 | -1>(1);
    return (
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="icon"
          aria-label="Decrement"
          onClick={() => {
            setDirection(-1);
            setValue((v) => v - 1);
          }}
        >
          −
        </Button>
        <SlidingNumber {...args} value={value} direction={direction} />
        <Button
          variant="secondary"
          size="icon"
          aria-label="Increment"
          onClick={() => {
            setDirection(1);
            setValue((v) => v + 1);
          }}
        >
          +
        </Button>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Increment" }));
    // The neighbours of 13 are rendered, so 14 now exists
    await expect(await canvas.findByText("14")).toBeInTheDocument();
  },
});
