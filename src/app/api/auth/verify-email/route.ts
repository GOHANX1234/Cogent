import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { convex, api } from "@/lib/convex";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  const baseUrl =
    process.env.AUTH_URL ??
    process.env.NEXTAUTH_URL ??
    "http://localhost:5000";

  if (!token) {
    return NextResponse.redirect(`${baseUrl}/login?error=invalid-token`);
  }

  try {
    const tokenDoc = await convex.query(api.verificationTokens.getByToken, {
      token,
    });

    if (!tokenDoc || tokenDoc.type !== "email") {
      return NextResponse.redirect(`${baseUrl}/login?error=invalid-token`);
    }

    if (tokenDoc.expiresAt < Date.now()) {
      await convex.mutation(api.verificationTokens.deleteToken, {
        id: tokenDoc._id,
      });
      return NextResponse.redirect(`${baseUrl}/login?error=token-expired`);
    }

    await convex.mutation(api.users.verifyEmail, {
      userId: tokenDoc.userId,
    });

    await convex.mutation(api.verificationTokens.deleteToken, {
      id: tokenDoc._id,
    });

    const loginToken = randomBytes(32).toString("hex");
    await convex.mutation(api.verificationTokens.createToken, {
      userId: tokenDoc.userId,
      token: loginToken,
      expiresAt: Date.now() + 15 * 60 * 1000,
      type: "login",
    });

    return NextResponse.redirect(
      `${baseUrl}/email-verified?loginToken=${loginToken}`
    );
  } catch (err) {
    console.error("Verify email error:", err);
    return NextResponse.redirect(`${baseUrl}/login?error=server-error`);
  }
}
