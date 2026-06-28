"use client";

import { useState, useEffect, Suspense } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, ArrowRight, AlertCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CogentMark } from "@/components/Logo/CogentLogo";

const C = { bg: "#f0ebe3", border: "rgba(0,0,0,0.10)", text: "#0c0c0c", muted: "#6b6b6b", orange: "#f26207" };

const URL_ERRORS: Record<string, { icon: React.ReactNode; title: string; body: string; color: string; borderColor: string }> = {
  "token-expired": {
    icon: <Clock size={15} />,
    title: "Verification link expired",
    body: "Your email verification link expired. Please sign up again or use the resend option.",
    color: "#92400e", borderColor: "rgba(217,119,6,0.25)",
  },
  "invalid-token": {
    icon: <AlertCircle size={15} />,
    title: "Invalid verification link",
    body: "This link is invalid or has already been used. Please sign up or contact support.",
    color: "#dc2626", borderColor: "rgba(239,68,68,0.2)",
  },
  "server-error": {
    icon: <AlertCircle size={15} />,
    title: "Something went wrong",
    body: "We couldn't verify your email right now. Please try again or contact support.",
    color: "#dc2626", borderColor: "rgba(239,68,68,0.2)",
  },
};

function LoginInner() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const urlErrorKey = searchParams.get("error") ?? "";
  const urlError = URL_ERRORS[urlErrorKey];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password. If you just registered, please verify your email first.");
    } else {
      window.location.href = "/dashboard";
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: C.bg,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "24px", fontFamily: "var(--font-inter), system-ui, sans-serif",
    }}>
      <Link href="/"
        style={{ position: "absolute", top: 24, left: 28, display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: C.muted, fontSize: 13, fontWeight: 500, transition: "color .15s" }}
        onMouseOver={e => (e.currentTarget.style.color = C.text)}
        onMouseOut={e => (e.currentTarget.style.color = C.muted)}>
        ← Back to home
      </Link>

      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 32 }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: C.text, marginBottom: 24 }}>
            <CogentMark size={36} />
            <span style={{ fontWeight: 700, fontSize: 22, letterSpacing: "-0.03em" }}>Cogent</span>
          </Link>
          <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", color: C.text, margin: 0, marginBottom: 6 }}>Welcome back</h1>
          <p style={{ fontSize: 14, color: C.muted, margin: 0 }}>Sign in to your account</p>
        </div>

        {urlError && (
          <div style={{
            background: urlErrorKey === "token-expired" ? "rgba(254,243,199,0.8)" : "rgba(254,226,226,0.8)",
            border: `1px solid ${urlError.borderColor}`, borderRadius: 12,
            padding: "14px 16px", marginBottom: 20,
            display: "flex", gap: 10, alignItems: "flex-start",
          }}>
            <span style={{ color: urlError.color, flexShrink: 0, marginTop: 1 }}>{urlError.icon}</span>
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: urlError.color, margin: "0 0 2px" }}>{urlError.title}</p>
              <p style={{ fontSize: 13, color: urlError.color, margin: 0, lineHeight: 1.5, opacity: 0.85 }}>{urlError.body}</p>
            </div>
          </div>
        )}

        <Card style={{
          background: "rgba(255,255,255,0.70)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.95)",
          boxShadow: "0 2px 4px rgba(0,0,0,0.04), 0 12px 40px rgba(0,0,0,0.08), inset 0 1px 0 white",
          borderRadius: 18,
        }}>
          <CardHeader style={{ paddingBottom: 0 }} />
          <CardContent style={{ padding: "8px 28px 28px" }}>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {error && (
                <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, padding: "12px 14px", fontSize: 13, color: "#dc2626", lineHeight: 1.5 }}>
                  {error}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Label htmlFor="email" style={{ fontSize: 13, fontWeight: 500, color: C.text }}>Email address</Label>
                <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com"
                  style={{ background: "rgba(0,0,0,0.04)", border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 14, color: C.text, height: 42 }}
                  className="focus-visible:ring-orange-400 focus-visible:border-orange-400" />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Label htmlFor="password" style={{ fontSize: 13, fontWeight: 500, color: C.text }}>Password</Label>
                <div style={{ position: "relative" }}>
                  <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                    required placeholder="••••••••"
                    style={{ background: "rgba(0,0,0,0.04)", border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 14, color: C.text, height: 42, paddingRight: 44 }}
                    className="focus-visible:ring-orange-400 focus-visible:border-orange-400" />
                  <button type="button" onClick={() => setShowPassword(v => !v)}
                    style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: C.muted, display: "flex", alignItems: "center" }}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <Button type="submit" disabled={loading} style={{
                background: loading ? "rgba(242,98,7,0.6)" : C.orange, color: "#fff",
                borderRadius: 10, height: 44, fontSize: 15, fontWeight: 600, width: "100%",
                border: "none", cursor: loading ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                transition: "background .2s, transform .15s", boxShadow: "0 2px 12px rgba(242,98,7,0.25)",
              }}>
                {loading ? <><Loader2 size={16} className="animate-spin" /> Signing in…</> : <>Sign in <ArrowRight size={15} /></>}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p style={{ textAlign: "center", fontSize: 14, color: C.muted, marginTop: 20 }}>
          Don&apos;t have an account?{" "}
          <Link href="/register" style={{ color: C.orange, fontWeight: 600, textDecoration: "none" }}>Sign up free</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: "100vh", background: "#f0ebe3", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Loader2 size={28} color="#f26207" className="animate-spin" />
      </div>
    }>
      <LoginInner />
    </Suspense>
  );
}
