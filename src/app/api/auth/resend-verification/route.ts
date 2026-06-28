import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { convex, api } from "@/lib/convex";
import { sendVerificationEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await convex.query(api.users.getUserByEmail, { email });
    if (!user) {
      return NextResponse.json({ success: true }); // silent fail for security
    }

    if (user.emailVerified) {
      return NextResponse.json(
        { error: "Email already verified" },
        { status: 400 }
      );
    }

    const token = randomBytes(32).toString("hex");
    const expiresAt = Date.now() + 5 * 60 * 1000;

    await convex.mutation(api.verificationTokens.createToken, {
      userId: user._id,
      token,
      expiresAt,
      type: "email",
    });

    const baseUrl =
      process.env.AUTH_URL ??
      process.env.NEXTAUTH_URL ??
      "http://localhost:5000";
    const verificationUrl = `${baseUrl}/api/auth/verify-email?token=${token}`;

    await sendVerificationEmail(email, verificationUrl);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to resend email" },
      { status: 500 }
    );
  }
}
