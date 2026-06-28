"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useSession, signIn } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2, ArrowRight, Check, CheckCircle2, XCircle } from "lucide-react";
import { CogentMark } from "@/components/Logo/CogentLogo";

const C = { bg: "#f0ebe3", border: "rgba(0,0,0,0.10)", text: "#0c0c0c", muted: "#6b6b6b", orange: "#f26207" };

const HEARD_FROM = [
  "Twitter / X", "GitHub", "Google Search",
  "A friend or colleague", "YouTube", "Reddit",
  "Product Hunt", "Other",
];

const ROLES = [
  "Student / Learning to code", "Frontend Developer",
  "Backend Developer", "Full-stack Developer",
  "DevOps / Infrastructure", "Product Manager",
  "Designer", "Other",
];

function emailToFirstName(email: string): string {
  const local = email.split("@")[0] ?? "";
  const cleaned = local.replace(/[._\-+0-9]/g, " ").trim();
  const first = cleaned.split(" ")[0] ?? local;
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

function toUsername(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20);
}

type Step = "loading" | "auth-error" | "welcome" | "profile" | "heard-from" | "role" | "saving";
type UsernameStatus = "idle" | "checking" | "available" | "taken" | "invalid" | "too-short";

function OnboardingInner() {
  const { data: session, status, update } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [step, setStep] = useState<Step>("loading");
  const [authError, setAuthError] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const [heardFrom, setHeardFrom] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "authenticated") {
      const email = session?.user?.email ?? "";
      const fn = emailToFirstName(email);
      setFirstName(fn);
      setUsername(toUsername(fn));
      setStep("welcome");
      return;
    }
    const loginToken = searchParams.get("loginToken");
    if (!loginToken) {
      // searchParams may still be populating — wait for it
      return;
    }
    signIn("login-token", { loginToken, redirect: false }).then((result) => {
      if (result?.ok) {
        update().then((s) => {
          const email = (s as any)?.user?.email ?? "";
          const fn = emailToFirstName(email);
          setFirstName(fn);
          setUsername(toUsername(fn));
          setStep("welcome");
        });
      } else {
        setAuthError("This verification link has expired or already been used.");
        setStep("auth-error");
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, searchParams]);

  // Debounced username availability check
  const checkUsername = (value: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!value || value.length < 3) {
      setUsernameStatus("too-short");
      return;
    }
    if (!/^[a-z0-9_]+$/.test(value)) {
      setUsernameStatus("invalid");
      return;
    }

    setUsernameStatus("checking");
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/users/check-username?username=${encodeURIComponent(value)}`);
        const data = await res.json();
        if (data.reason === "invalid-chars") { setUsernameStatus("invalid"); return; }
        if (data.reason === "too-short") { setUsernameStatus("too-short"); return; }
        setUsernameStatus(data.available === true ? "available" : data.available === false ? "taken" : "idle");
      } catch {
        setUsernameStatus("idle");
      }
    }, 500);
  };

  const handleUsernameChange = (raw: string) => {
    const clean = raw.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20);
    setUsername(clean);
    checkUsername(clean);
  };

  const handleProfileNext = () => {
    if (!firstName.trim()) { setError("First name is required."); return; }
    if (!username.trim()) { setError("Username is required."); return; }
    if (usernameStatus === "taken") { setError("That username is taken. Please choose another."); return; }
    if (usernameStatus === "invalid") { setError("Username can only contain letters, numbers, and underscores."); return; }
    if (usernameStatus === "too-short") { setError("Username must be at least 3 characters."); return; }
    if (usernameStatus === "checking") { setError("Please wait while we check username availability."); return; }
    setError("");
    setStep("heard-from");
  };

  const handleHeardFromNext = () => {
    if (!heardFrom) { setError("Please select an option."); return; }
    setError("");
    setStep("role");
  };

  const handleFinish = async () => {
    if (!role) { setError("Please select an option."); return; }
    setError("");
    setStep("saving");
    const res = await fetch("/api/auth/complete-onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstName: firstName.trim(), lastName: lastName.trim() || undefined, username: username.trim(), heardFrom, role }),
    });
    if (res.ok) {
      router.push("/dashboard");
    } else {
      setStep("role");
      setError("Something went wrong. Please try again.");
    }
  };

  const progress = { welcome: 0, profile: 25, "heard-from": 50, role: 75, saving: 100, loading: 0, "auth-error": 0 }[step] ?? 0;

  if (step === "loading") {
    return (
      <Screen>
        <Loader2 size={32} color={C.orange} className="animate-spin" />
        <p style={{ color: C.muted, fontSize: 15, marginTop: 16 }}>Setting up your account…</p>
      </Screen>
    );
  }

  if (step === "auth-error") {
    return (
      <Screen>
        <div style={{ textAlign: "center", maxWidth: 360 }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <span style={{ fontSize: 24 }}>⚠️</span>
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: C.text, marginBottom: 10 }}>Link expired</h2>
          <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.6, marginBottom: 24 }}>{authError}</p>
          <a href="/login" style={{ display: "inline-block", background: C.orange, color: "#fff", padding: "11px 28px", borderRadius: 10, fontSize: 14, fontWeight: 600, textDecoration: "none" }}>Go to sign in</a>
        </div>
      </Screen>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "var(--font-inter), system-ui, sans-serif" }}>
      <header style={{ padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <CogentMark size={28} />
          <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.03em", color: C.text }}>Cogent</span>
        </div>
        {step !== "welcome" && (
          <span style={{ fontSize: 12, color: C.muted, fontWeight: 500 }}>
            Step {step === "profile" ? 1 : step === "heard-from" ? 2 : 3} of 3
          </span>
        )}
      </header>

      {step !== "welcome" && (
        <div style={{ height: 2, background: "rgba(0,0,0,0.06)" }}>
          <div style={{ height: "100%", background: C.orange, width: `${progress}%`, transition: "width .4s ease" }} />
        </div>
      )}

      <div style={{ maxWidth: 520, margin: "0 auto", padding: "48px 24px 80px" }}>

        {/* ── WELCOME ── */}
        {step === "welcome" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ width: 72, height: 72, borderRadius: 20, background: "rgba(242,98,7,0.10)", border: "1px solid rgba(242,98,7,0.20)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 28px" }}>
              <span style={{ fontSize: 32 }}>👋</span>
            </div>
            <h1 style={{ fontSize: "clamp(26px,6vw,36px)", fontWeight: 700, letterSpacing: "-0.02em", color: C.text, marginBottom: 12 }}>
              Welcome to Cogent!
            </h1>
            <p style={{ fontSize: 16, color: C.muted, lineHeight: 1.7, marginBottom: 40 }}>
              Let&apos;s get you set up in just a few quick steps.
            </p>
            <button onClick={() => setStep("profile")} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.orange, color: "#fff", border: "none", borderRadius: 12, padding: "14px 32px", fontSize: 16, fontWeight: 600, cursor: "pointer", boxShadow: "0 2px 16px rgba(242,98,7,0.30)" }}
              onMouseOver={e => (e.currentTarget.style.transform = "translateY(-1px)")}
              onMouseOut={e => (e.currentTarget.style.transform = "translateY(0)")}>
              Let&apos;s get started <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* ── PROFILE ── */}
        {step === "profile" && (
          <div>
            <h2 style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em", color: C.text, marginBottom: 8 }}>Tell us about yourself</h2>
            <p style={{ fontSize: 15, color: C.muted, marginBottom: 32, lineHeight: 1.6 }}>You can always update these later in settings.</p>
            {error && <ErrorBox msg={error} />}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="First name *">
                  <input value={firstName}
                    onChange={e => { setFirstName(e.target.value); setUsername(toUsername(e.target.value)); checkUsername(toUsername(e.target.value)); }}
                    placeholder="Alex" style={inputStyle}
                    onFocus={e => (e.currentTarget.style.borderColor = C.orange)}
                    onBlur={e => (e.currentTarget.style.borderColor = C.border)} />
                </Field>
                <Field label="Last name (optional)">
                  <input value={lastName} onChange={e => setLastName(e.target.value)}
                    placeholder="Johnson" style={inputStyle}
                    onFocus={e => (e.currentTarget.style.borderColor = C.orange)}
                    onBlur={e => (e.currentTarget.style.borderColor = C.border)} />
                </Field>
              </div>

              {/* Username field with live check */}
              <Field label="Username *">
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.muted, fontSize: 14, zIndex: 1 }}>@</span>
                  <input
                    value={username}
                    onChange={e => handleUsernameChange(e.target.value)}
                    placeholder="alexj"
                    style={{
                      ...inputStyle,
                      paddingLeft: 28,
                      paddingRight: 36,
                      borderColor: usernameStatus === "available" ? "#22c55e"
                        : usernameStatus === "taken" || usernameStatus === "invalid" ? "#ef4444"
                        : C.border,
                    }}
                    onFocus={e => { if (usernameStatus === "idle" || usernameStatus === "too-short") e.currentTarget.style.borderColor = C.orange; }}
                    onBlur={e => {
                      if (usernameStatus !== "available" && usernameStatus !== "taken" && usernameStatus !== "invalid")
                        e.currentTarget.style.borderColor = C.border;
                    }}
                  />
                  {/* Status icon */}
                  <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", display: "flex", alignItems: "center" }}>
                    {usernameStatus === "checking" && <Loader2 size={15} color={C.muted} className="animate-spin" />}
                    {usernameStatus === "available" && <CheckCircle2 size={16} color="#22c55e" />}
                    {(usernameStatus === "taken" || usernameStatus === "invalid") && <XCircle size={16} color="#ef4444" />}
                  </span>
                </div>
                {/* Status hint */}
                <div style={{ height: 18, marginTop: 4 }}>
                  {usernameStatus === "available" && (
                    <p style={{ fontSize: 12, color: "#22c55e", margin: 0 }}>✓ Username is available</p>
                  )}
                  {usernameStatus === "taken" && (
                    <p style={{ fontSize: 12, color: "#ef4444", margin: 0 }}>✗ Username is already taken</p>
                  )}
                  {usernameStatus === "invalid" && (
                    <p style={{ fontSize: 12, color: "#ef4444", margin: 0 }}>Only letters, numbers, and underscores allowed</p>
                  )}
                  {usernameStatus === "too-short" && username.length > 0 && (
                    <p style={{ fontSize: 12, color: C.muted, margin: 0 }}>Must be at least 3 characters</p>
                  )}
                </div>
              </Field>
            </div>
            <NavButtons onNext={handleProfileNext} />
          </div>
        )}

        {/* ── HEARD FROM ── */}
        {step === "heard-from" && (
          <div>
            <h2 style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em", color: C.text, marginBottom: 8 }}>Where did you hear about us?</h2>
            <p style={{ fontSize: 15, color: C.muted, marginBottom: 32 }}>Help us understand how people find Cogent.</p>
            {error && <ErrorBox msg={error} />}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {HEARD_FROM.map(opt => (
                <OptionCard key={opt} label={opt} selected={heardFrom === opt} onClick={() => { setHeardFrom(opt); setError(""); }} />
              ))}
            </div>
            <NavButtons onBack={() => setStep("profile")} onNext={handleHeardFromNext} />
          </div>
        )}

        {/* ── ROLE ── */}
        {step === "role" && (
          <div>
            <h2 style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em", color: C.text, marginBottom: 8 }}>What best describes you?</h2>
            <p style={{ fontSize: 15, color: C.muted, marginBottom: 32 }}>We&apos;ll personalise your experience based on your role.</p>
            {error && <ErrorBox msg={error} />}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {ROLES.map(opt => (
                <OptionCard key={opt} label={opt} selected={role === opt} onClick={() => { setRole(opt); setError(""); }} />
              ))}
            </div>
            <NavButtons onBack={() => setStep("heard-from")} onNext={handleFinish} nextLabel="Finish →" />
          </div>
        )}

        {/* ── SAVING ── */}
        {step === "saving" && (
          <div style={{ textAlign: "center", paddingTop: 40 }}>
            <Loader2 size={36} color={C.orange} className="animate-spin" style={{ margin: "0 auto 20px" }} />
            <p style={{ fontSize: 16, color: C.muted }}>Setting up your workspace…</p>
          </div>
        )}

      </div>
    </div>
  );
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{label}</label>
      {children}
    </div>
  );
}

function ErrorBox({ msg }: { msg: string }) {
  return (
    <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, padding: "12px 14px", fontSize: 13, color: "#dc2626", marginBottom: 20 }}>
      {msg}
    </div>
  );
}

function OptionCard({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 14px", borderRadius: 10, fontSize: 14, fontWeight: 500,
      cursor: "pointer", textAlign: "left", transition: "all .15s",
      background: selected ? "rgba(242,98,7,0.08)" : "#fff",
      border: selected ? `1.5px solid ${C.orange}` : `1px solid ${C.border}`,
      color: selected ? C.orange : C.text,
      boxShadow: selected ? "0 0 0 3px rgba(242,98,7,0.08)" : "none",
    }}>
      <span>{label}</span>
      {selected && (
        <span style={{ width: 18, height: 18, borderRadius: "50%", background: C.orange, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Check size={11} color="#fff" />
        </span>
      )}
    </button>
  );
}

function NavButtons({ onBack, onNext, nextLabel = "Continue" }: { onBack?: () => void; onNext: () => void; nextLabel?: string }) {
  return (
    <div style={{ display: "flex", gap: 10, marginTop: 32 }}>
      {onBack && (
        <button onClick={onBack} style={{ flex: 1, padding: "12px", border: `1px solid ${C.border}`, color: C.muted, background: "none", borderRadius: 10, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
          ← Back
        </button>
      )}
      <button onClick={onNext} style={{ flex: onBack ? 2 : 1, background: C.orange, color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer", padding: "12px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: "0 2px 12px rgba(242,98,7,0.25)" }}>
        {nextLabel} {nextLabel === "Continue" && <ArrowRight size={14} />}
      </button>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%", background: "#fff", border: `1px solid ${C.border}`,
  color: C.text, padding: "10px 12px", borderRadius: 10, fontSize: 14,
  outline: "none", boxSizing: "border-box", transition: "border-color .15s",
};

export default function OnboardingPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Loader2 size={32} color="#f26207" className="animate-spin" />
      </div>
    }>
      <OnboardingInner />
    </Suspense>
  );
}
