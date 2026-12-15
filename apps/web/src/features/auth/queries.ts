import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/shared/db";
import { users } from "@/shared/db/schema";
import { getSession } from "./auth";

// Only what pages and actions need to authorize a request. Anything passed to a
// client component is sent to the browser, so don't widen this to the full row.
export const getAuthenticatedUser = cache(async () => {
  await connection();

  const session = await getSession();
  if (!session) return null;

  const result = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(eq(users.id, session.userId));

  return result[0] || null;
});

export async function getUserByEmail(email: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  });
  return user || null;
}
