"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, ArrowRight, Mail, CheckCircle2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CogentMark } from "@/components/Logo/CogentLogo";

const C = { bg: "#f0ebe3", border: "rgba(0,0,0,0.10)", text: "#0c0c0c", muted: "#6b6b6b", orange: "#f26207" };

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<{ type: "duplicate" | "generic"; msg: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [stage, setStage] = useState<"form" | "check-email">("form");
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (stage !== "check-email") return;
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/auth/poll-verification?email=${encodeURIComponent(email)}`);
        const data = await res.json();
        if (data.verified && data.loginToken) {
          clearInterval(pollRef.current!);
          router.push(`/onboarding?loginToken=${data.loginToken}`);
        }
      } catch { /* silent */ }
    }, 3000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [stage, email, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      if (res.status === 409) {
        setError({ type: "duplicate", msg: data.error });
      } else {
        setError({ type: "generic", msg: data.error || "Something went wrong. Please try again." });
      }
      return;
    }
    setStage("check-email");
  };

  const handleResend = async () => {
    setResending(true);
    setResent(false);
    const res = await fetch("/api/auth/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setResending(false);
    if (res.ok) setResent(true);
  };

  return (
    <div style={{
      minHeight: "100vh", background: C.bg,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "24px", fontFamily: "var(--font-inter), system-ui, sans-serif",
    }}>
      {stage === "form" && (
        <Link href="/"
          style={{ position: "absolute", top: 24, left: 28, display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: C.muted, fontSize: 13, fontWeight: 500 }}
          onMouseOver={e => (e.currentTarget.style.color = C.text)}
          onMouseOut={e => (e.currentTarget.style.color = C.muted)}>
          ← Back to home
        </Link>
      )}

      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 32 }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: C.text, marginBottom: 24 }}>
            <CogentMark size={36} />
            <span style={{ fontWeight: 700, fontSize: 22, letterSpacing: "-0.03em" }}>Cogent</span>
          </Link>

          {stage === "form" ? (
            <>
              <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", color: C.text, margin: 0, marginBottom: 6 }}>Create your account</h1>
              <p style={{ fontSize: 14, color: C.muted, margin: 0 }}>Start coding for free — no card required</p>
            </>
          ) : (
            <>
              <div style={{ width: 60, height: 60, borderRadius: "50%", background: "rgba(242,98,7,0.08)", border: "1px solid rgba(242,98,7,0.20)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                <Mail size={26} color={C.orange} />
              </div>
              <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em", color: C.text, margin: 0, marginBottom: 8 }}>Check your inbox</h1>
              <p style={{ fontSize: 14, color: C.muted, margin: 0, textAlign: "center", lineHeight: 1.65 }}>
                We sent a verification link to<br />
                <strong style={{ color: C.text }}>{email}</strong>
              </p>
            </>
          )}
        </div>

        <Card style={{
          background: "rgba(255,255,255,0.70)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.95)",
          boxShadow: "0 2px 4px rgba(0,0,0,0.04), 0 12px 40px rgba(0,0,0,0.08), inset 0 1px 0 white",
          borderRadius: 18,
        }}>
          <CardHeader style={{ paddingBottom: 0 }} />
          <CardContent style={{ padding: "8px 28px 28px" }}>
            {stage === "form" ? (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>

                {/* Duplicate email error — special treatment */}
                {error?.type === "duplicate" && (
                  <div style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.18)", borderRadius: 12, padding: "14px 16px" }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: "#b91c1c", margin: "0 0 4px" }}>
                      Account already exists
                    </p>
                    <p style={{ fontSize: 13, color: "#b91c1c", margin: 0, lineHeight: 1.5, opacity: 0.9 }}>
                      An account with <strong>{email}</strong> already exists.{" "}
                      <Link href="/login" style={{ color: "#b91c1c", textDecoration: "underline", fontWeight: 600 }}>
                        Sign in instead?
                      </Link>
                    </p>
                  </div>
                )}

                {/* Generic error */}
                {error?.type === "generic" && (
                  <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, padding: "12px 14px", fontSize: 13, color: "#dc2626" }}>
                    {error.msg}
                  </div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <Label htmlFor="email" style={{ fontSize: 13, fontWeight: 500, color: C.text }}>Email address</Label>
                  <Input id="email" type="email" value={email}
                    onChange={e => { setEmail(e.target.value); setError(null); }}
                    required placeholder="you@example.com"
                    style={{ background: "rgba(0,0,0,0.04)", border: `1px solid ${error?.type === "duplicate" ? "rgba(239,68,68,0.4)" : C.border}`, borderRadius: 10, fontSize: 14, color: C.text, height: 42 }}
                    className="focus-visible:ring-orange-400 focus-visible:border-orange-400" />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <Label htmlFor="password" style={{ fontSize: 13, fontWeight: 500, color: C.text }}>
                    Password <span style={{ color: C.muted, fontWeight: 400 }}>(min. 8 characters)</span>
                  </Label>
                  <div style={{ position: "relative" }}>
                    <Input id="password" type={showPassword ? "text" : "password"} value={password}
                      onChange={e => setPassword(e.target.value)}
                      required minLength={8} placeholder="••••••••"
                      style={{ background: "rgba(0,0,0,0.04)", border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 14, color: C.text, height: 42, paddingRight: 44 }}
                      className="focus-visible:ring-orange-400 focus-visible:border-orange-400" />
                    <button type="button" onClick={() => setShowPassword(v => !v)}
                      style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: C.muted, display: "flex", alignItems: "center" }}>
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <Button type="submit" disabled={loading} style={{
                  background: loading ? "rgba(242,98,7,0.6)" : C.orange, color: "#fff", borderRadius: 10,
                  height: 44, fontSize: 15, fontWeight: 600, width: "100%", border: "none",
                  cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center",
                  justifyContent: "center", gap: 8, boxShadow: "0 2px 12px rgba(242,98,7,0.25)",
                }}>
                  {loading ? <><Loader2 size={16} className="animate-spin" /> Creating account…</> : <>Create account <ArrowRight size={15} /></>}
                </Button>

                <p style={{ fontSize: 12, color: C.muted, textAlign: "center", margin: 0 }}>
                  By signing up you agree to our Terms of Service and Privacy Policy.
                </p>
              </form>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 18, paddingTop: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(242,98,7,0.06)", border: "1px solid rgba(242,98,7,0.15)", borderRadius: 12, padding: "14px 16px" }}>
                  <Loader2 size={16} color={C.orange} className="animate-spin" style={{ flexShrink: 0 }} />
                  <p style={{ fontSize: 13, color: "#92400e", margin: 0, lineHeight: 1.5 }}>
                    Waiting for you to click the link in your email… this page will continue automatically once verified.
                  </p>
                </div>
                <div style={{ background: "rgba(0,0,0,0.03)", borderRadius: 12, padding: "14px 16px" }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: C.text, margin: "0 0 4px" }}>Next step</p>
                  <p style={{ fontSize: 13, color: C.muted, margin: 0, lineHeight: 1.55 }}>
                    Open your email and click <strong>"Confirm your email — Cogent"</strong>. After you tap the link, come back here — onboarding will start automatically.
                  </p>
                </div>
                <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
                  <p style={{ fontSize: 12, color: C.muted, margin: 0, textAlign: "center" }}>Didn't receive it? Check your spam folder or resend.</p>
                  <button onClick={handleResend} disabled={resending || resent}
                    style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 10, height: 40, fontSize: 13, fontWeight: 500, color: resent ? "#22c55e" : C.text, cursor: resending || resent ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                    {resending
                      ? <><Loader2 size={13} className="animate-spin" /> Sending…</>
                      : resent
                        ? <><CheckCircle2 size={13} /> Email sent!</>
                        : <><RefreshCw size={13} /> Resend verification email</>}
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {stage === "form" && (
          <p style={{ textAlign: "center", fontSize: 14, color: C.muted, marginTop: 20 }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: C.orange, fontWeight: 600, textDecoration: "none" }}>Sign in</Link>
          </p>
        )}
      </div>
    </div>
  );
}
