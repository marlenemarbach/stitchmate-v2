import preview from "../../.storybook/preview";
import { Spinner } from "./Spinner";

const meta = preview.meta({
  component: Spinner,
  args: { "aria-label": "Loading" },
});

export const Default = meta.story();

export const Large = meta.story({ args: { className: "size-8" } });
