import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { convex, api } from "@/lib/convex";
import { getLanguageFromExtension } from "@/lib/utils";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: projectId } = await params;
  const { name, path, content } = await req.json();

  try {
    const file = await convex.mutation(api.files.createFile, {
      name,
      path,
      content: content ?? "",
      language: getLanguageFromExtension(name),
      projectId,
      userId: session.user.id,
    });

    return NextResponse.json(file, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
}
