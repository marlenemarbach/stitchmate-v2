import { useEffect, useState, type PropsWithChildren } from "react";
import {
  DocsContainer as BaseContainer,
  type DocsContainerProps,
} from "@storybook/addon-docs/blocks";
import { stitchmateTheme } from "./brand";

const docsThemes = {
  light: stitchmateTheme("light"),
  dark: stitchmateTheme("dark"),
};

const isDark = () => document.documentElement.classList.contains("dark");

/**
 * Docs page that follows the toolbar theme switch. The theme decorator
 * toggles `.dark` on <html>, so we watch that class.
 */
export function DocsContainer({
  children,
  ...props
}: PropsWithChildren<DocsContainerProps>) {
  const [dark, setDark] = useState(isDark);

  useEffect(() => {
    const observer = new MutationObserver(() => setDark(isDark()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <BaseContainer {...props} theme={dark ? docsThemes.dark : docsThemes.light}>
      {children}
    </BaseContainer>
  );
}
