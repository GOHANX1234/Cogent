import { NextResponse } from "next/server";
import { convex, api } from "@/lib/convex";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json({ verified: false });
  }

  try {
    const user = await convex.query(api.users.getUserByEmail, { email });

    if (!user || !user.emailVerified) {
      return NextResponse.json({ verified: false });
    }

    const tokenDoc = await convex.query(
      api.verificationTokens.getLoginTokenByUser,
      { userId: user._id }
    );

    if (!tokenDoc || tokenDoc.expiresAt < Date.now()) {
      return NextResponse.json({ verified: true, loginToken: null });
    }

    return NextResponse.json({
      verified: true,
      loginToken: tokenDoc.token,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ verified: false });
  }
}
