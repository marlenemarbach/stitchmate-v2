import { addons } from "storybook/manager-api";
import { stitchmateTheme } from "./brand";

// Storybook's UI keeps following the OS light/dark setting, now in Stitchmate branding
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
const applyTheme = () =>
  addons.setConfig({
    theme: stitchmateTheme(darkQuery.matches ? "dark" : "light"),
  });

applyTheme();
darkQuery.addEventListener("change", applyTheme);
