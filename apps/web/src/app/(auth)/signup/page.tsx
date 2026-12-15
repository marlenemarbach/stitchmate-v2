import { SignupForm } from "@/features/auth";
import { getCurrentUser } from "@/features/auth/server";

export default async function Signup() {
  const user = await getCurrentUser();

  return <SignupForm isGuest={user?.role === "guest"} />;
}
