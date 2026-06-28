import { NextResponse } from "next/server";
import { convex, api } from "@/lib/convex";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const username = searchParams.get("username")?.trim().toLowerCase();

  if (!username || username.length < 3) {
    return NextResponse.json({ available: null, reason: "too-short" });
  }

  if (!/^[a-z0-9_]+$/.test(username)) {
    return NextResponse.json({ available: false, reason: "invalid-chars" });
  }

  if (username.length > 20) {
    return NextResponse.json({ available: false, reason: "too-long" });
  }

  try {
    const available = await convex.query(api.users.isUsernameAvailable, {
      username,
    });
    return NextResponse.json({ available });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ available: null, reason: "error" });
  }
}
