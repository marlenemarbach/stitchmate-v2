import { redirect } from "next/navigation";
import { getCurrentUser } from "../queries";
import { GuestToast } from "./GuestToast";

export async function GuestUserToast() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <GuestToast isGuest={user.role === "guest"} />;
}
