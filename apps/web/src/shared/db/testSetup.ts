import { afterEach, beforeEach, mock } from "bun:test";
import { LibSQLDatabase, drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as schema from "./schema";

export function setupTestDb() {
  let db: LibSQLDatabase<typeof schema>;
  let directory: string;

  beforeEach(async () => {
    // A file, because libsql loses a :memory: database after a transaction.
    directory = mkdtempSync(join(tmpdir(), "stitchmate-test-"));
    db = drizzle({
      connection: `file:${join(directory, "test.db")}`,
      schema,
      casing: "snake_case",
    });
    await migrate(db, { migrationsFolder: "./drizzle" });
    mock.module("@/shared/db", () => ({ db }));
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  return () => db;
}
