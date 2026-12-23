import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

/**
 * The type scale, set up in `styles.css`. DM Sans in weights 400, 500 and 600.
 * Nothing is smaller than the 13px caption, and changing numbers use
 * `tabular-nums`. Inputs use the UI role, and body size on touch screens so
 * iOS does not zoom into them.
 */
const meta = preview.meta({
  parameters: { layout: "centered" },
});

const roles = [
  {
    name: "Title",
    className: "text-2xl font-semibold",
    style: { fontSize: "24px", fontWeight: "600" },
  },
  {
    name: "Heading",
    className: "text-lg font-semibold",
    style: { fontSize: "18px", fontWeight: "600" },
  },
  {
    name: "Body",
    className: "text-base",
    style: { fontSize: "16px", fontWeight: "400" },
  },
  {
    name: "UI",
    className: "text-sm font-medium",
    style: { fontSize: "14px", fontWeight: "500" },
  },
  {
    name: "Caption",
    className: "text-xs",
    style: { fontSize: "13px", fontWeight: "400" },
  },
];

export const Scale = meta.story({
  render: () => (
    <dl className="grid grid-cols-[6rem_1fr] items-baseline gap-4">
      {roles.map(({ name, className }) => (
        <div key={name} className="contents">
          <dt className="text-xs text-muted-foreground">{name}</dt>
          <dd className={className}>Count each row as you knit</dd>
        </div>
      ))}
    </dl>
  ),
  play: async ({ canvas }) => {
    const samples = canvas.getAllByRole("definition");
    for (const [i, { style }] of roles.entries()) {
      await expect(samples[i]).toHaveStyle(style);
    }
  },
});
