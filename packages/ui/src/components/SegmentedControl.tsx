import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { cn } from "../lib/utils";

const rootClassName = "relative flex items-center gap-2 rounded-full p-2";
const itemClassName =
  "flex aspect-square h-full items-center justify-center rounded-full [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:stroke-3 [&_svg:not([class*='size-'])]:size-4";

/**
 * Tells an item whether it is in the highlight layer. The second copy must not create radio buttons.
 */
const HighlightLayerContext = createContext(false);

/**
 * A segmented control. The highlight is an `aria-hidden` copy of the items
 * in inverted colors, laid over the real ones and clipped to the selected
 * item, so the clip-path slides from one side to the other on change.
 */
export function SegmentedControl({
  children,
  className,
  value: valueProp,
  defaultValue,
  onValueChange,
  ...props
}: React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = valueProp === undefined ? internalValue : valueProp;
  const rootRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const highlight = highlightRef.current;
    const active = rootRef.current?.querySelector<HTMLElement>(
      "[role='radio'][data-state='checked']",
    );
    if (!highlight || !active) return;

    const { offsetTop, offsetLeft, offsetWidth, offsetHeight } = active;
    const width = highlight.offsetWidth;
    const height = highlight.offsetHeight;
    const top = (offsetTop / height) * 100;
    const bottom = 100 - ((offsetTop + offsetHeight) / height) * 100;
    const left = (offsetLeft / width) * 100;
    const right = 100 - ((offsetLeft + offsetWidth) / width) * 100;
    highlight.style.clipPath = `inset(${top.toFixed(2)}% ${right.toFixed(2)}% ${bottom.toFixed(2)}% ${left.toFixed(2)}% round 9999px)`;
  }, [value]);

  return (
    <RadioGroupPrimitive.Root
      ref={rootRef}
      className={cn(
        rootClassName,
        "bg-foreground/5 inset-shadow-2xs inset-shadow-black/10 dark:inset-shadow-xs dark:inset-shadow-black/50",
        className,
      )}
      value={value ?? ""}
      onValueChange={(next) => {
        setInternalValue(next);
        onValueChange?.(next);
      }}
      {...props}
    >
      {children}
      {/* The drop shadow sits on a wrapper, because a clip-path would cut
          off a shadow on the clipped layer itself. A filter on the parent
          follows the clipped shape, so the shadow moves with the pill. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 drop-shadow-sm drop-shadow-black/25 dark:drop-shadow-md dark:drop-shadow-black/70"
      >
        <div
          ref={highlightRef}
          data-slot="segmented-control-highlight"
          className={cn(
            rootClassName,
            className,
            "absolute inset-0 bg-foreground bg-linear-to-b from-white/3 to-black/10 text-background dark:to-black/25 transition-[clip-path] duration-250 ease-[ease] motion-reduce:transition-none dark:text-neutral-800",
          )}
        >
          <HighlightLayerContext value={true}>
            {children}
          </HighlightLayerContext>
        </div>
      </div>
    </RadioGroupPrimitive.Root>
  );
}

export function SegmentedControlItem({
  children,
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>) {
  if (useContext(HighlightLayerContext)) {
    return (
      <span
        className={cn(
          itemClassName,
          // A white top rim is invisible on the light pill of dark mode, so
          // there a dark bottom edge gives the depth instead.
          "inset-shadow-2xs inset-shadow-white/25 dark:inset-shadow-[0_-1.5px_0_rgb(0_0_0/0.25)]",
          className,
        )}
      >
        {children}
      </span>
    );
  }

  return (
    <RadioGroupPrimitive.Item
      className={cn(
        itemClassName,
        "transition-colors duration-250 ease-[ease] hover:bg-foreground/7",
        className,
      )}
      {...props}
    >
      {children}
    </RadioGroupPrimitive.Item>
  );
}
