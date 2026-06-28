"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { CogentMark } from "@/components/Logo/CogentLogo";

const C = { bg: "#f0ebe3", text: "#0c0c0c", muted: "#6b6b6b", orange: "#f26207" };

function EmailVerifiedInner() {
  const searchParams = useSearchParams();
  const loginToken = searchParams.get("loginToken");

  return (
    <div style={{
      minHeight: "100vh", background: C.bg,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "24px", fontFamily: "var(--font-inter), system-ui, sans-serif",
    }}>
      <div style={{ width: "100%", maxWidth: 420, textAlign: "center" }}>

        <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none", color: C.text, marginBottom: 40 }}>
          <CogentMark size={30} />
          <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-0.03em" }}>Cogent</span>
        </Link>

        <div style={{
          background: "rgba(255,255,255,0.75)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.95)",
          boxShadow: "0 2px 4px rgba(0,0,0,0.04), 0 12px 40px rgba(0,0,0,0.08)",
          borderRadius: 20, padding: "40px 36px 36px",
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            background: "rgba(34,197,94,0.10)", border: "1.5px solid rgba(34,197,94,0.25)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 22px",
          }}>
            <CheckCircle2 size={30} color="#22c55e" />
          </div>

          <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", color: C.text, margin: "0 0 10px" }}>
            Email verified!
          </h1>

          <p style={{ fontSize: 15, color: C.muted, lineHeight: 1.7, margin: "0 0 28px" }}>
            Your email has been confirmed. If you still have the sign-up tab open,
            you'll be taken to onboarding automatically.
          </p>

          <div style={{ background: "rgba(242,98,7,0.06)", border: "1px solid rgba(242,98,7,0.15)", borderRadius: 12, padding: "14px 16px", marginBottom: 24 }}>
            <p style={{ fontSize: 13, color: "#92400e", margin: 0, lineHeight: 1.6 }}>
              💡 <strong>Go back to the tab where you were signing up</strong> — it will automatically continue to onboarding. Or click below to continue here.
            </p>
          </div>

          {loginToken ? (
            <Link href={`/onboarding?loginToken=${loginToken}`}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                background: C.orange, color: "#fff", textDecoration: "none",
                borderRadius: 11, padding: "13px 28px", fontSize: 15, fontWeight: 600,
                boxShadow: "0 2px 16px rgba(242,98,7,0.28)", transition: "transform .15s",
              }}
              onMouseOver={e => (e.currentTarget.style.transform = "translateY(-1px)")}
              onMouseOut={e => (e.currentTarget.style.transform = "translateY(0)")}>
              Continue to onboarding →
            </Link>
          ) : (
            <Link href="/login"
              style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                background: C.orange, color: "#fff", textDecoration: "none",
                borderRadius: 11, padding: "13px 28px", fontSize: 15, fontWeight: 600,
                boxShadow: "0 2px 16px rgba(242,98,7,0.28)",
              }}>
              Sign in to Cogent →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EmailVerifiedPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: "100vh", background: "#f0ebe3", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontSize: 14, color: "#6b6b6b" }}>Loading…</div>
      </div>
    }>
      <EmailVerifiedInner />
    </Suspense>
  );
}
