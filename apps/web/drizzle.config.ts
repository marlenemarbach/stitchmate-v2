import { defineConfig } from "drizzle-kit";

const devConfig = defineConfig({
  out: "./drizzle",
  schema: "./src/shared/db/schema.ts",
  dialect: "turso",
  casing: "snake_case",
  dbCredentials: {
    url: process.env.TURSO_CONNECTION_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
  },
});

const prodConfig = defineConfig({
  out: "./drizzle",
  schema: "./src/shared/db/schema.ts",
  dialect: "turso",
  casing: "snake_case",
  dbCredentials: {
    url: process.env.TURSO_CONNECTION_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
  },
});

export default process.env.NODE_ENV === "development" ? devConfig : prodConfig;
