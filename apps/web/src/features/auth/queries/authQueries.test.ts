import { describe, expect, mock, test } from "bun:test";
import { users } from "@/shared/db/schema";
import { setupTestDb } from "@/shared/db/testSetup";
import { generateJWT } from "../lib/auth";

const getDb = setupTestDb();
let token: string | undefined;

mock.module("next/server", () => ({ connection: async () => {} }));
mock.module("next/headers", () => ({
  cookies: async () => ({ get: () => token && { value: token } }),
}));

const { getAuthenticatedUser } = await import("./authQueries");

describe("getAuthenticatedUser", () => {
  test("returns only the id and role of the signed-in user", async () => {
    await getDb()
      .insert(users)
      .values({ id: "u1", email: "knitter@example.com", password: "hash" });
    token = await generateJWT({ userId: "u1" });

    const user = await getAuthenticatedUser();

    expect(user).toEqual({ id: "u1", role: "user" });
  });

  test("returns null without a session", async () => {
    token = undefined;
    expect(await getAuthenticatedUser()).toBeNull();
  });
});
