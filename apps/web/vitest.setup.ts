import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// server-only throws outside a React Server Components build.
vi.mock("server-only", () => ({}));

// The getter hands out the database setupTestDb opened for the running test.
vi.mock("@/shared/db", async () => {
  const { testDb } = await import("@/shared/db/testDb");
  return {
    get db() {
      return testDb.current;
    },
  };
});
