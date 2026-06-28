import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { convex, api } from "@/lib/convex";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await convex.query(api.users.getUser, {
    id: session.user.id as any,
  });

  if (!user?.onboardingComplete) redirect("/onboarding");

  const projects = await convex.query(api.projects.getUserProjects, {
    userId: session.user.id,
  });

  return <DashboardClient initialProjects={projects} user={session.user} />;
}
