import { SignupForm } from "@/features/auth/components/SignupForm";
import { getAuthenticatedUser } from "@/features/auth/queries/authQueries";

export default async function Signup() {
  const user = await getAuthenticatedUser();

  return <SignupForm isGuest={user?.role === "guest"} />;
}
