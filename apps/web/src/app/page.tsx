import { redirect } from "next/navigation";
import { getSession } from "@/features/auth/server";

export default async function Home() {
  const session = await getSession();
  if (!session) redirect("/login");
  redirect("/projects");
}
