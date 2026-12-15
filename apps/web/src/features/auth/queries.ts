import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { eq, getTableColumns } from "drizzle-orm";
import { db } from "@/shared/db";
import { users } from "@/shared/db/schema";
import { getSession } from "./auth";

// Anything passed to a client component is sent to the browser, so leave the hash out.
const { password: _password, ...safeUserColumns } = getTableColumns(users);

export const getCurrentUser = cache(async () => {
  await connection();

  const session = await getSession();
  if (!session) return null;

  const result = await db
    .select(safeUserColumns)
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
