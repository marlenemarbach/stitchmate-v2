import { create } from "storybook/theming";

// Stitchmate tokens (src/styles.css) as hex — Storybook's theme helpers can't
// parse oklch.
export const colors = {
  light: {
    bg: "#fbfaf9",
    fg: "#0c0a09",
    border: "#e8e4e3",
    bar: "#ffffff",
    accent: "#a62379",
  },
  dark: {
    bg: "#0c0a09",
    fg: "#fbfaf9",
    border: "#2b2422",
    bar: "#1d1816",
    accent: "#c62d91",
  },
};

export const fontBase = '"DM Sans", sans-serif';

const logoPath =
  "M0 1.00201C0 0.10291 1.09409 -0.339453 1.71899 0.306989L9.28101 8.12977C9.67409 8.53641 10.3259 8.53641 10.719 8.12977L18.281 0.306989C18.9059 -0.339453 20 0.102912 20 1.00201V17.1318C20 17.9188 19.6908 18.6742 19.139 19.2353L11.426 27.0786C10.6423 27.8755 9.35766 27.8755 8.57399 27.0786L0.860983 19.2353C0.309211 18.6742 0 17.9188 0 17.1318V1.00201Z";

const logoUri = (fill: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="28" viewBox="0 0 20 28"><path d="${logoPath}" fill="${fill}"/></svg>`,
  )}`;

// Logo + wordmark, like the app header
const brandTitle = (fill: string) =>
  `<span style="display:inline-flex;align-items:center;gap:10px;font-family:${fontBase.replace(/"/g, "'")};font-size:17px;font-weight:600;letter-spacing:-0.01em"><img src="${logoUri(fill)}" alt="" style="height:20px;width:auto" />Stitchmate</span>`;

export function stitchmateTheme(mode: "light" | "dark") {
  const c = colors[mode];
  return create({
    base: mode,
    brandTitle: brandTitle(c.fg),
    fontBase,
    colorSecondary: c.accent,
    appBg: c.bg,
    appContentBg: c.bg,
    appPreviewBg: c.bg,
    appBorderColor: c.border,
    textColor: c.fg,
    barBg: c.bar,
  });
}
