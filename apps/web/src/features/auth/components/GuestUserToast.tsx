import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "../queries/authQueries";
import { GuestToast } from "./GuestToast";

export async function GuestUserToast() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  return <GuestToast isGuest={user.role === "guest"} />;
}
