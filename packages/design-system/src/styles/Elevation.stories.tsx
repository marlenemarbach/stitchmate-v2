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
      <Surface className="elevation bg-wip text-white" label="wip" />
      <Surface
        className="elevation-subtle bg-destructive/10 text-destructive"
        label="destructive"
      />
      <Surface
        className="elevation-subtle bg-popup"
        label="popup"
      />
    </div>
  ),
});

const variants = [
  {
    name: "accent",
    old: "elevation bg-accent text-accent-foreground",
    now: "elevation elevation-hover bg-accent/90 text-accent-foreground",
  },
  {
    name: "neutral",
    old: "elevation-subtle bg-foreground/8",
    now: "elevation-subtle elevation-hover bg-foreground/5",
  },
  {
    name: "destructive",
    old: "elevation-subtle bg-destructive/15 text-destructive",
    now: "elevation-subtle elevation-hover bg-destructive/10 text-destructive",
  },
];

/** Every surface has `elevation-hover` and is shown hovered. */
export const Hover = meta.story({
  parameters: { pseudo: { hover: true } },
  render: () => (
    <div className="flex flex-wrap gap-4">
      {variants.map((v) => (
        <Surface key={v.name} className={v.now} label={v.name} />
      ))}
    </div>
  ),
});

/**
 * Hovered states, compared. Top row: the old Button hover, which changed the
 * background color (e.g. `hover:bg-accent`). Bottom row: `elevation-hover`.
 */
export const HoverComparison = meta.story({
  parameters: { pseudo: { hover: true } },
  render: () => (
    <div className="grid grid-cols-3 gap-4">
      {variants.map((v) => (
        <Surface key={`old-${v.name}`} className={v.old} label={`old ${v.name}`} />
      ))}
      {variants.map((v) => (
        <Surface key={`new-${v.name}`} className={v.now} label={`new ${v.name}`} />
      ))}
    </div>
  ),
});
