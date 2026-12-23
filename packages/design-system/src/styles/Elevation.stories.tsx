import preview from "../../.storybook/preview";

/**
 * `elevation` and `elevation-subtle` are Tailwind utilities (defined in
 * `styles.css`) that lift a surface off the background with a 1px hairline
 * ring in `--input` (8% white in dark mode, 8% black in light mode). They work
 * on top of any background color and replace a border. Use `elevation` on
 * strong fills such as `bg-accent`, and `elevation-subtle` on neutral
 * surfaces; they differ only in their hover tint.
 *
 * Add `elevation-hover` for a hover state: a tint layer over the background
 * color. `elevation` lightens, `elevation-subtle` tints toward the text color.
 * Override the color with `--elevation-hover-tint`, and add `--elevation-tint`
 * to the transition-property to animate it.
 */
const meta = preview.meta({
  parameters: { layout: "centered" },
});

const Surface = ({ className, label }: { className: string; label: string }) => (
  <div
    className={`grid h-24 w-40 place-items-center rounded-2xl text-sm font-medium ${className}`}
  >
    {label}
  </div>
);

export const Elevation = meta.story({
  render: () => (
    <Surface
      className="elevation bg-accent/90 text-accent-foreground"
      label="elevation"
    />
  ),
});

export const Subtle = meta.story({
  render: () => (
    <Surface
      className="elevation-subtle bg-foreground/5"
      label="elevation-subtle"
    />
  ),
});

export const OnColoredSurfaces = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Surface
        className="elevation bg-accent/90 text-accent-foreground"
        label="accent"
      />
      <Surface className="elevation bg-wip text-background" label="wip" />
      <Surface
        className="elevation-subtle bg-destructive/10 text-destructive-text"
        label="destructive"
      />
      <Surface
        className="elevation-subtle bg-popup"
        label="popup"
      />
    </div>
  ),
});
