import { definePreview } from "@storybook/react-vite";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import addonThemes, { withThemeByClassName } from "@storybook/addon-themes";
import addonPseudoStates from "storybook-addon-pseudo-states";
import { DocsContainer } from "./DocsContainer";
import "./preview.css";

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonThemes(), addonPseudoStates()],
  decorators: [
    // Toolbar switch: toggles the `.dark` class on <html>
    withThemeByClassName({
      themes: { light: "", dark: "dark" },
      defaultTheme: "dark",
    }),
  ],
  parameters: {
    layout: "centered",
    docs: { container: DocsContainer },
    a11y: { test: "todo" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  tags: ["autodocs"],
});
