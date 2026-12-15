import nextEnv from "@next/env";
import path from "node:path";
import { defineConfig } from "vitest/config";

// Vitest does not read .env files into process.env; Next does.
nextEnv.loadEnvConfig(import.meta.dirname);

const designSystem = path.resolve(import.meta.dirname, "../../packages/design-system/src");

export default defineConfig({
  resolve: {
    alias: [
      { find: "@design-system/lib", replacement: `${designSystem}/lib` },
      { find: "@design-system", replacement: `${designSystem}/components` },
      { find: "@", replacement: path.resolve(import.meta.dirname, "src") },
    ],
  },
  test: {
    environment: "happy-dom",
    setupFiles: ["./vitest.setup.ts"],
  },
});
