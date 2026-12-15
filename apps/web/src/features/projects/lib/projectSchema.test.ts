import { describe, expect, test } from "bun:test";
import { ProjectSchema, SubCounterSchema } from "./projectSchema";

describe("row limits", () => {
  test.each([
    { row: 0, valid: false },
    { row: 1, valid: true },
    { row: 99, valid: true },
    { row: 100, valid: false },
  ])("row $row is valid: $valid", ({ row, valid }) => {
    const count = ProjectSchema.partial().safeParse({ count: row });
    const startRow = SubCounterSchema.partial().safeParse({ startRow: row });
    expect(count.success).toBe(valid);
    expect(startRow.success).toBe(valid);
  });
});
