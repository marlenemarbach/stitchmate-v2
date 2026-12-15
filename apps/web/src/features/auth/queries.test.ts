import { describe, expect, mock, test } from "bun:test";
import { users } from "@/shared/db/schema";
import { setupTestDb } from "@/shared/db/testSetup";
import { generateJWT } from "./auth";

const getDb = setupTestDb();
let token: string | undefined;

mock.module("next/server", () => ({ connection: async () => {} }));
mock.module("next/headers", () => ({
  cookies: async () => ({ get: () => token && { value: token } }),
}));

const { getCurrentUser } = await import("./queries");

describe("getCurrentUser", () => {
  test("returns the signed-in user without the password hash", async () => {
    await getDb()
      .insert(users)
      .values({ id: "u1", email: "knitter@example.com", password: "hash" });
    token = await generateJWT({ userId: "u1" });

    const user = await getCurrentUser();

    expect(user).toMatchObject({ id: "u1", role: "user" });
    expect(user).not.toHaveProperty("password");
  });

  test("returns null without a session", async () => {
    token = undefined;
    expect(await getCurrentUser()).toBeNull();
  });
});
