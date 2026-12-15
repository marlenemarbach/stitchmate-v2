import { SignupForm } from "@/features/auth";
import { getAuthenticatedUser } from "@/features/auth/server";

export default async function Signup() {
  const user = await getAuthenticatedUser();

  return <SignupForm isGuest={user?.role === "guest"} />;
}
