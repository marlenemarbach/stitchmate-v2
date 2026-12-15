import { describe, expect, test, vi } from "vitest";
import { users } from "@/shared/db/schema";
import { setupTestDb } from "@/shared/db/testSetup";
import { generateJWT } from "../lib/auth";
import { getAuthenticatedUser } from "./authQueries";

const getDb = setupTestDb();
const session = vi.hoisted(() => ({ token: undefined as string | undefined }));

vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => session.token && { value: session.token } }),
}));


describe("getAuthenticatedUser", () => {
  test("returns only the id and role of the signed-in user", async () => {
    await getDb()
      .insert(users)
      .values({ id: "u1", email: "knitter@example.com", password: "hash" });
    session.token = await generateJWT({ userId: "u1" });

    const user = await getAuthenticatedUser();

    expect(user).toEqual({ id: "u1", role: "user" });
  });

  test("returns null without a session", async () => {
    session.token = undefined;
    expect(await getAuthenticatedUser()).toBeNull();
  });
});
