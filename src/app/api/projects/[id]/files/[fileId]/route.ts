import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { convex, api } from "@/lib/convex";
import { getLanguageFromExtension } from "@/lib/utils";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; fileId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: projectId, fileId } = await params;
  const body = await req.json();

  try {
    const updated = await convex.mutation(api.files.updateFile, {
      fileId,
      projectId,
      userId: session.user.id,
      content: body.content,
      name: body.name,
      path: body.path,
      language: body.name ? getLanguageFromExtension(body.name) : undefined,
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; fileId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: projectId, fileId } = await params;

  try {
    await convex.mutation(api.files.deleteFile, {
      fileId,
      projectId,
      userId: session.user.id,
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
