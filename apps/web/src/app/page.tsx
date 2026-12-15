import { redirect } from "next/navigation";
import { getSession } from "@/features/auth/lib/auth";

export default async function Home() {
  const session = await getSession();
  if (!session) redirect("/login");
  redirect("/projects");
}
