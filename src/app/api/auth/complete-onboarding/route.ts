import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { convex, api } from "@/lib/convex";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { firstName, lastName, username, heardFrom, role } = await req.json();

    if (!firstName || !username || !heardFrom || !role) {
      return NextResponse.json(
        { error: "All required fields must be provided" },
        { status: 400 }
      );
    }

    const user = await convex.mutation(api.users.completeOnboarding, {
      userId: session.user.id as any,
      firstName,
      lastName: lastName || undefined,
      username,
      heardFrom,
      role,
    });

    return NextResponse.json({ success: true, user });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to save onboarding data" },
      { status: 500 }
    );
  }
}
