import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { convex, api } from "@/lib/convex";
import EditorLayout from "@/components/Layout/EditorLayout";

export default async function EditorPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { projectId } = await params;

  const project = await convex.query(api.projects.getProject, {
    id: projectId,
    userId: session.user.id,
  });

  if (!project) notFound();

  return (
    <EditorLayout
      project={{
        id: project._id,
        name: project.name,
        description: project.description ?? undefined,
        language: project.language,
        isPublic: project.isPublic,
        createdAt: new Date(project._creationTime).toISOString(),
        updatedAt: new Date(project.updatedAt).toISOString(),
        userId: project.userId,
      }}
      initialFiles={project.files.map((f: any) => ({
        id: f.id,
        name: f.name,
        path: f.path,
        content: f.content,
        language: f.language,
        projectId: f.projectId,
        createdAt: new Date(f.createdAt).toISOString(),
        updatedAt: new Date(f.updatedAt).toISOString(),
      }))}
    />
  );
}
