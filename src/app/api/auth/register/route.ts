import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { convex, api } from "@/lib/convex";
import { sendVerificationEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    const existing = await convex.query(api.users.getUserByEmail, { email });
    if (existing) {
      if (existing.emailVerified) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }

      // Account exists but email was never verified — resend a fresh link
      const token = randomBytes(32).toString("hex");
      const expiresAt = Date.now() + 5 * 60 * 1000;
      await convex.mutation(api.verificationTokens.createToken, {
        userId: existing._id,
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
      return NextResponse.json({ success: true, email }, { status: 201 });
    }

    const hashed = await bcrypt.hash(password, 12);

    const user = await convex.mutation(api.users.createUser, {
      email,
      password: hashed,
    });

    if (!user) {
      return NextResponse.json(
        { error: "Failed to create account" },
        { status: 500 }
      );
    }

    const token = randomBytes(32).toString("hex");
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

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

    return NextResponse.json({ success: true, email }, { status: 201 });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    if (message.includes("Email already registered")) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
